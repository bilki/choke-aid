import { useState } from 'react';
import { emergencyNumberFor, emergencyTelLink } from './domain/countries';
import { useT } from './i18n/useT';
import Onboarding from './onboarding/Onboarding';
import Settings from './onboarding/Settings';
import InstallHint from './pwa/InstallHint';
import { StoreProvider, useStore } from './storage/store';

function Shell() {
  const { data } = useStore();
  const t = useT();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [onboarded, setOnboarded] = useState(data.country !== null);

  return (
    <main className="app">
      <h1>{t('appTitle')}</h1>
      <p role="note" className="placeholder-note">
        {t('placeholderNote')}
      </p>
      {!onboarded || !data.country ? (
        <Onboarding onDone={() => setOnboarded(true)} />
      ) : settingsOpen ? (
        <Settings onClose={() => setSettingsOpen(false)} />
      ) : (
        <>
          <p>
            <a href={emergencyTelLink(data.country)}>
              {t('emergencyNumber', { n: emergencyNumberFor(data.country) })}
            </a>
          </p>
          <p>{t('homeBody')}</p>
          <button type="button" onClick={() => setSettingsOpen(true)}>
            {t('openSettings')}
          </button>
        </>
      )}
      <InstallHint />
    </main>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
