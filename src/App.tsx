import { lazy, Suspense, useEffect, useState } from 'react';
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
import ProtocolView from './modes/protocol/ProtocolView';
import Onboarding from './onboarding/Onboarding';
import Settings from './onboarding/Settings';
import UpdateToast from './pwa/UpdateToast';
import InstallHint from './pwa/InstallHint';
import { useThemeColor } from './pwa/themeColor';
import SaveWarning from './storage/SaveWarning';
import { StoreProvider, useStore } from './storage/store';
import Icon from './ui/Icon';

/** Lazy so the illustrated Guide stays out of the first load. The PWA precaches the chunk. */
const GuideView = lazy(() => import('./modes/guide/GuideView'));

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
    <div className="home">
      <SaveWarning />
      <h2 className="large-title">{t('homePrompt')}</h2>
      <div className="cards">
        <Link className="card card-link card-protocol" to="/protocol">
          <span className="card-body">
            <strong>{t('protocolButton')}</strong>
            <span>{t('protocolSub')}</span>
          </span>
          <Icon name="chevronRight" size={22} />
        </Link>
        <Link className="card card-link" to="/guide">
          <span className="card-body">
            <strong>{t('guideButton')}</strong>
            <span>{t('guideSub')}</span>
          </span>
          <Icon name="chevronRight" size={22} />
        </Link>
      </div>
      <ul className="list">
        <li>
          <Link className="list-row list-row-link" to="/settings">
            <span>{t('openSettings')}</span>
            <Icon name="chevronRight" size={18} />
          </Link>
        </li>
      </ul>
    </div>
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
  useThemeColor(mode === 'protocol');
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
      {mode === 'protocol' ? (
        <h1 className="sr-only">{t('appTitle')}</h1>
      ) : (
        <header className="navbar">
          <div className="navbar-side">
            {location.pathname !== '/' && onboarded && country && (
              <Link className="navbar-back" to="/">
                <Icon name="chevronLeft" size={20} />
                <span>{t('backHome')}</span>
              </Link>
            )}
          </div>
          <h1 className="navbar-title">{t('appTitle')}</h1>
          <div className="navbar-side" />
        </header>
      )}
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
          <Route
            path="/guide"
            element={
              <Suspense
                fallback={
                  <p className="lead" role="status">
                    {t('guideLoading')}
                  </p>
                }
              >
                <GuideView country={country} />
              </Suspense>
            }
          />
          <Route
            path="/settings"
            element={<Settings onClose={() => navigate('/')} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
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
