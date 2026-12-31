import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { STORAGE_KEY } from '../storage/persist';
import { exportBackup } from '../storage/backup';
import type { StoreData } from '../storage/schema';

beforeEach(() => localStorage.clear());

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

describe('onboarding', () => {
  it('picks country, adds a child, stores birth month/year/createdAt and no age', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Spain|España/ }));
    // Spanish UI now, derived from country
    expect(
      screen.getByRole('heading', { name: /Añadir un niño/ }),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Nombre o apodo/), 'Luz');
    await user.selectOptions(screen.getByLabelText('Mes de nacimiento'), '3');
    const year = new Date().getFullYear() - 2;
    await user.selectOptions(
      screen.getByLabelText('Año de nacimiento'),
      String(year),
    );
    await user.click(
      screen.getByRole('button', { name: 'Guardar y continuar' }),
    );

    await user.click(screen.getByRole('link', { name: /Protocolo/ }));
    expect(screen.getByRole('link', { name: /112/ })).toHaveAttribute(
      'href',
      'tel:112',
    );
    await waitFor(() => expect(stored().profiles).toHaveLength(1));
    const p = stored().profiles[0];
    expect(p).toMatchObject({ name: 'Luz', birthYear: year, birthMonth: 3 });
    expect(new Date(p.createdAt).toISOString()).toBe(p.createdAt);
    expect(Object.keys(p).some((k) => /age/i.test(k))).toBe(false);
    expect(stored().country).toBe('ES');
  });

  it('allows skipping the child', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /United States/ }));
    await user.click(screen.getByRole('button', { name: 'Skip for now' }));
    await user.click(screen.getByRole('link', { name: /Protocol/ }));
    expect(screen.getByRole('link', { name: /911/ })).toHaveAttribute(
      'href',
      'tel:911',
    );
    expect(stored().profiles).toEqual([]);
  });

  it('requires a birth month and year', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /United Kingdom/ }));
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose a birth month and year.',
    );
    expect(stored().profiles).toEqual([]);
  });

  it('rejects a birth month in the future', async () => {
    // Only Date is faked, so the test does not depend on the real month
    // (in December no future month exists in the current year).
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2025, 5, 15) });
    try {
      await rejectsFutureMonth();
    } finally {
      vi.useRealTimers();
    }
  });

  async function rejectsFutureMonth() {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /United Kingdom/ }));
    const now = new Date();
    await user.selectOptions(
      screen.getByLabelText('Birth month'),
      String(now.getMonth() + 2),
    );
    await user.selectOptions(
      screen.getByLabelText('Birth year'),
      String(now.getFullYear()),
    );
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/future/);
    expect(stored().profiles).toEqual([]);
  }

  it('does not crash on corrupt localStorage', () => {
    localStorage.setItem(STORAGE_KEY, '{{{ corrupt');
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'Where are you?' }),
    ).toBeInTheDocument();
  });
});

describe('settings import', () => {
  const existing: StoreData = {
    version: 1,
    country: 'US',
    profiles: [
      {
        id: 'x',
        name: 'Keep',
        birthYear: 2020,
        birthMonth: 2,
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ],
    lastUsedProfileId: 'x',
  };

  async function openSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Settings' }));
    return user;
  }

  const file = (text: string) =>
    new File([text], 'b.json', { type: 'application/json' });

  it('shows an error for an invalid file and leaves data untouched', async () => {
    const user = await openSettings();
    await user.upload(screen.getByTestId('import-input'), file('not json'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /not valid JSON/,
    );
    expect(stored()).toEqual(existing);
    expect(screen.getByText(/Keep/)).toBeInTheDocument();
  });

  it('shows an error for a wrong-version backup and leaves data untouched', async () => {
    const user = await openSettings();
    await user.upload(
      screen.getByTestId('import-input'),
      file(JSON.stringify({ ...existing, version: 9 })),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /unsupported version/,
    );
    expect(stored()).toEqual(existing);
  });

  it('imports a valid backup and replaces data', async () => {
    const user = await openSettings();
    const incoming: StoreData = {
      ...existing,
      country: 'ES',
      profiles: [{ ...existing.profiles[0], id: 'y', name: 'Nuevo' }],
      lastUsedProfileId: 'y',
    };
    await user.upload(
      screen.getByTestId('import-input'),
      file(exportBackup(incoming)),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Replace my data' }),
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Copia importada.',
    );
    await waitFor(() => expect(stored()).toEqual(incoming));
  });

  it('asks first, focuses Cancel, and leaves data untouched on cancel', async () => {
    const user = await openSettings();
    const incoming: StoreData = {
      ...existing,
      country: 'ES',
      profiles: [],
      lastUsedProfileId: null,
    };
    await user.upload(
      screen.getByTestId('import-input'),
      file(exportBackup(incoming)),
    );
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent(
      'On this device now. Profiles: 1. Country: United States.',
    );
    expect(dialog).toHaveTextContent(
      'In the backup. Profiles: 0. Country: Spain.',
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    expect(stored()).toEqual(existing);
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/cancelled/);
    expect(stored()).toEqual(existing);
    expect(screen.getByText(/Keep/)).toBeInTheDocument();
  });

  it('does not ask for confirmation when the file is invalid', async () => {
    const user = await openSettings();
    await user.upload(screen.getByTestId('import-input'), file('not json'));
    await screen.findByRole('alert');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('shows the confirmation in Spanish for Spain', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...existing, country: 'ES' }),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Ajustes' }));
    await user.upload(
      screen.getByTestId('import-input'),
      file(exportBackup(existing)),
    );
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('País: España');
    expect(dialog).toHaveTextContent('País: Estados Unidos');
    expect(
      screen.getByRole('button', { name: 'Reemplazar mis datos' }),
    ).toBeInTheDocument();
  });

  it('deletes a profile only after confirmation', async () => {
    const user = await openSettings();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(stored().profiles).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Confirm delete' }));
    await waitFor(() => expect(stored().profiles).toHaveLength(0));
    expect(stored().lastUsedProfileId).toBeNull();
  });
});
