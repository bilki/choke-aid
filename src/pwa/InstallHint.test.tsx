import { act, render, screen } from '@testing-library/react';
import { StoreProvider } from '../storage/store';
import { STORAGE_KEY } from '../storage/persist';
import InstallHint from './InstallHint';

function seed(country: 'US' | 'UK' | 'ES') {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      country,
      profiles: [],
      lastUsedProfileId: null,
    }),
  );
}

function renderHint() {
  return render(
    <StoreProvider>
      <InstallHint />
    </StoreProvider>,
  );
}

function offerInstall() {
  act(() => {
    window.dispatchEvent(new Event('beforeinstallprompt'));
  });
}

describe('InstallHint i18n', () => {
  it('shows the install button in English', () => {
    seed('UK');
    renderHint();
    offerInstall();
    expect(
      screen.getByRole('button', { name: 'Install app' }),
    ).toBeInTheDocument();
  });

  it('shows the install button in Spanish, with tú', () => {
    seed('ES');
    renderHint();
    offerInstall();
    expect(
      screen.getByRole('button', { name: 'Instala la app' }),
    ).toBeInTheDocument();
  });

  it('translates the iOS hint and its dismiss button', () => {
    seed('ES');
    const ua = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      );
    renderHint();
    expect(screen.getByText(/toca Compartir/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument();
    ua.mockRestore();
  });
});
