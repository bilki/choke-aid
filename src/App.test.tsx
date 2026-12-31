import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App, { DISCLAIMER_SESSION_KEY } from './App';
import { STORAGE_KEY } from './storage/persist';

describe('App', () => {
  it('renders the title and pending review notice on the home screen', () => {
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
    expect(screen.getByRole('note')).toHaveTextContent(
      /pending clinician review/i,
    );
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
});
