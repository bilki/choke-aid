import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { STORAGE_KEY } from '../../storage/persist';
import type { StoreData } from '../../storage/schema';
import type { Country } from '../../domain/countries';

const now = new Date();
const profile = (id: string, name: string, yearsAgo: number) => ({
  id,
  name,
  birthYear: now.getFullYear() - yearsAgo,
  birthMonth: 1,
  createdAt: '2024-01-01T00:00:00.000Z',
});

function seed(country: Country, profiles: StoreData['profiles'] = []) {
  const data: StoreData = {
    version: 1,
    country,
    profiles,
    lastUsedProfileId: profiles.length
      ? profiles[profiles.length - 1].id
      : null,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

async function openProtocol() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('link', { name: /Protocol|Protocolo/ }));
  return user;
}

describe('protocol mode', () => {
  beforeEach(() => localStorage.clear());

  it.each([
    ['US', '911'],
    ['UK', '999'],
    ['ES', '112'],
  ] as const)('shows %s emergency number with a tel: link', async (c, n) => {
    seed(c);
    await openProtocol();
    const link = screen.getByRole('link', { name: new RegExp(n) });
    expect(link).toHaveAttribute('href', `tel:${n}`);
  });

  it('with no profile asks for an age group and still shows the emergency call', async () => {
    seed('US');
    const user = await openProtocol();
    expect(screen.getByText('Choose an age group')).toBeInTheDocument();
    expect(screen.queryByText(/Step 1 of/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Baby/ }));
    expect(screen.getByText(/Step 1 of/)).toBeInTheDocument();
  });

  it('starts at once for a stored infant profile with zero selection taps', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    await openProtocol();
    expect(screen.getByText(/Showing: Mia, Baby/)).toBeInTheDocument();
    expect(screen.getByText(/Step 1 of/)).toBeInTheDocument();
  });

  it('switches age group with one tap and shows a safe fallback without data', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^Child/ }));
    expect(screen.getByText(/Showing: Child \(1 to 7\)/)).toBeInTheDocument();
    expect(screen.getByText('Not available yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
    expect(screen.queryByText(/Step 1 of/)).not.toBeInTheDocument();
  });

  it('switches between profiles with one tap', async () => {
    seed('US', [profile('a', 'Mia', 0), profile('b', 'Leo', 4)]);
    const user = await openProtocol();
    expect(screen.getByText(/Showing: Leo, Child/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mia' }));
    expect(screen.getByText(/Showing: Mia, Baby/)).toBeInTheDocument();
  });

  it('follows question options and shows the placeholder banner and no disclaimer', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    const banner = () =>
      expect(screen.getByRole('note')).toHaveTextContent(
        'PLACEHOLDER CONTENT, NOT VERIFIED MEDICAL GUIDANCE',
      );
    banner();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/What is happening now/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /not responding/ }));
    expect(screen.getByText(/Start CPR/)).toBeInTheDocument();
    banner();
    expect(document.body).not.toHaveTextContent(/not a substitute/i);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows Spanish banner and fallback for Spain', async () => {
    seed('ES');
    const user = await openProtocol();
    expect(screen.getByRole('note')).toHaveTextContent(
      'CONTENIDO PROVISIONAL, NO ES UNA GUÍA MÉDICA VERIFICADA',
    );
    await user.click(screen.getByRole('button', { name: /Bebé/ }));
    expect(screen.getByText('Aún no disponible')).toBeInTheDocument();
  });
});

describe('guide mode', () => {
  it('shows the placeholder banner and disclaimers', async () => {
    seed('US');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Guide/ }));
    expect(screen.getByRole('note')).toHaveTextContent(/PLACEHOLDER CONTENT/);
    expect(screen.getByText('Disclaimers')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /documentation/ }),
    ).toBeInTheDocument();
  });
});
