import { useState } from 'react';
import { useT } from '../i18n/useT';
import { useInstallPrompt } from './useInstallPrompt';
import { isStandalone, shouldShowIosHint } from './platform';

const DISMISS_KEY = 'choke-aid:ios-hint-dismissed';

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export default function InstallHint() {
  const t = useT();
  const { canInstall, prompt } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(readDismissed);

  const showIos = shouldShowIosHint({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    standalone: isStandalone(
      navigator as Navigator & { standalone?: boolean },
      window.matchMedia?.('(display-mode: standalone)').matches ?? false,
    ),
    dismissed,
  });

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // storage unavailable; dismissal lasts for this session only
    }
    setDismissed(true);
  };

  if (canInstall) {
    return (
      <div className="banner install-hint">
        <button
          type="button"
          className="btn btn-small"
          onClick={() => void prompt()}
        >
          {t('installApp')}
        </button>
      </div>
    );
  }

  if (showIos) {
    return (
      <div className="banner install-hint">
        <p className="banner-text">{t('installIosHint')}</p>
        <button
          type="button"
          className="btn btn-small btn-plain"
          onClick={dismiss}
        >
          {t('installDismiss')}
        </button>
      </div>
    );
  }

  return null;
}
