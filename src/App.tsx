import { useEffect, useState } from 'react';
import {
  HashRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import DisclaimerModal from './DisclaimerModal';
import { useDocumentLang, useT } from './i18n/useT';
import GuideView from './modes/guide/GuideView';
import ProtocolView from './modes/protocol/ProtocolView';
import Onboarding from './onboarding/Onboarding';
import Settings from './onboarding/Settings';
import UpdateToast from './pwa/UpdateToast';
import InstallHint from './pwa/InstallHint';
import SaveWarning from './storage/SaveWarning';
import { StoreProvider, useStore } from './storage/store';

export const DISCLAIMER_SESSION_KEY = 'choke-aid:disclaimer-seen';

function disclaimerSeen(): boolean {
  try {
    return sessionStorage.getItem(DISCLAIMER_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function Home() {
  const t = useT();
  return (
    <>
      <SaveWarning />
      <h2>{t('homePrompt')}</h2>
      <div className="big-buttons">
        <Link className="big-button big-button-protocol" to="/protocol">
          <strong>{t('protocolButton')}</strong>
          <span>{t('protocolSub')}</span>
        </Link>
        <Link className="big-button big-button-guide" to="/guide">
          <strong>{t('guideButton')}</strong>
          <span>{t('guideSub')}</span>
        </Link>
      </div>
      <p>
        <Link to="/settings">{t('openSettings')}</Link>
      </p>
    </>
  );
}

function Shell() {
  const { data, acceptDisclaimer } = useStore();
  const t = useT();
  useDocumentLang();
  const location = useLocation();
  const navigate = useNavigate();
  const [onboarded, setOnboarded] = useState(data.country !== null);
  const [accepted, setAccepted] = useState(disclaimerSeen);

  const mode = location.pathname.startsWith('/protocol') ? 'protocol' : 'guide';
  useEffect(() => {
    document.body.classList.remove('mode-protocol', 'mode-guide');
    document.body.classList.add(`mode-${mode}`);
  }, [mode]);

  const accept = () => {
    try {
      sessionStorage.setItem(DISCLAIMER_SESSION_KEY, '1');
    } catch {
      // Session storage unavailable: the disclaimer shows again next launch.
    }
    acceptDisclaimer();
    setAccepted(true);
  };

  const country = data.country;

  return (
    <main className={mode === 'protocol' ? 'app app-protocol' : 'app'}>
      {/* Never over the protocol route: the emergency bar and the call link
          must be usable at once, with nothing to dismiss. */}
      {!accepted && mode !== 'protocol' && (
        <DisclaimerModal onAccept={accept} />
      )}
      <h1 className={mode === 'protocol' ? 'sr-only' : undefined}>
        {t('appTitle')}
      </h1>
      {mode !== 'protocol' && <UpdateToast />}
      {!onboarded || !country ? (
        <Onboarding onDone={() => setOnboarded(true)} />
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/protocol"
            element={<ProtocolView country={country} />}
          />
          <Route path="/guide" element={<GuideView />} />
          <Route
            path="/settings"
            element={<Settings onClose={() => navigate('/')} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
      {location.pathname !== '/' &&
        mode !== 'protocol' &&
        onboarded &&
        country && (
          <p>
            <Link to="/">{t('backHome')}</Link>
          </p>
        )}
      {mode !== 'protocol' && <InstallHint />}
    </main>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </StoreProvider>
  );
}
