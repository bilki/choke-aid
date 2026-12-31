import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App, { DISCLAIMER_SESSION_KEY } from './App';
import { STORAGE_KEY } from './storage/persist';

describe('App', () => {
  it('renders the title and no review banner on the home screen', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'US',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'Choke Aid' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Protocol/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Guide/ })).toBeInTheDocument();
  });

  it('shows the launch disclaimer once per session and requires one tap', async () => {
    sessionStorage.removeItem(DISCLAIMER_SESSION_KEY);
    const user = userEvent.setup();
    const first = render(<App />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/not a substitute/);
    expect(dialog).toHaveTextContent(/pending clinician review/);
    await user.click(screen.getByRole('button', { name: /I understand/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    first.unmount();
    render(<App />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the disclaimer in Spanish for Spain', () => {
    sessionStorage.removeItem(DISCLAIMER_SESSION_KEY);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'ES',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    render(<App />);
    expect(screen.getByRole('dialog')).toHaveTextContent(/no sustituye/);
  });

  it('never shows the disclaimer modal on a direct #/protocol open', () => {
    sessionStorage.removeItem(DISCLAIMER_SESSION_KEY);
    window.location.hash = '#/protocol';
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'US',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    render(<App />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/not a substitute/i);
    expect(screen.getByRole('link', { name: /Call 911/ })).toHaveAttribute(
      'href',
      'tel:911',
    );
  });

  it('keeps the disclaimer for Home after leaving the protocol unacknowledged', async () => {
    sessionStorage.removeItem(DISCLAIMER_SESSION_KEY);
    window.location.hash = '#/protocol';
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'US',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/not a substitute/);
  });

  it('shows the UK voice attribution in Settings', async () => {
    window.location.hash = '#/settings';
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'US',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    render(<App />);
    expect(screen.getByText(/Cori Samuel \(LibriVox\)/)).toBeInTheDocument();
  });
});

describe('save failure warning', () => {
  it('shows on Home in the user language, and not on the protocol screen', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'ES',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    sessionStorage.setItem(DISCLAIMER_SESSION_KEY, '1');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    window.location.hash = '#/';
    const home = render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent(/copia de seguridad/);
    home.unmount();
    window.location.hash = '#/protocol';
    render(<App />);
    expect(screen.queryByText(/copia de seguridad/)).not.toBeInTheDocument();
    window.location.hash = '';
    vi.restoreAllMocks();
  });
});

describe('document language', () => {
  const seedCountry = (country: string) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country,
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    sessionStorage.setItem(DISCLAIMER_SESSION_KEY, '1');
    window.location.hash = '#/';
  };

  it.each([
    ['US', 'en'],
    ['UK', 'en-GB'],
    ['ES', 'es'],
  ])('sets lang for %s to %s', (country, lang) => {
    seedCountry(country);
    render(<App />);
    expect(document.documentElement.lang).toBe(lang);
  });

  it('is en before onboarding and follows a country change', async () => {
    localStorage.clear();
    sessionStorage.setItem(DISCLAIMER_SESSION_KEY, '1');
    window.location.hash = '#/';
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.lang).toBe('en');
    seedCountry('US');
    window.location.hash = '#/settings';
    cleanup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Country'), 'ES');
    expect(document.documentElement.lang).toBe('es');
    await user.selectOptions(screen.getByLabelText('País'), 'UK');
    expect(document.documentElement.lang).toBe('en-GB');
    window.location.hash = '';
  });

  it('re-shows the disclaimer from Settings and keeps the review line there', async () => {
    sessionStorage.setItem(DISCLAIMER_SESSION_KEY, '1');
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'US',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Settings/ }));
    expect(
      screen.getByText('Content is pending clinician review.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Show the disclaimer' }),
    );
    expect(screen.getByRole('dialog')).toHaveTextContent(/not a substitute/);
    await user.click(
      screen.getByRole('button', { name: 'I understand, continue' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('loads the Guide route lazily', async () => {
    window.location.hash = '#/guide';
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'US',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: 'What to do' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/clinician review/);
  });
});
