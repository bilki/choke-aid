import { useState } from 'react';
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
      <div className="install-hint">
        <button type="button" onClick={() => void prompt()}>
          Install app
        </button>
      </div>
    );
  }

  if (showIos) {
    return (
      <div className="install-hint">
        <p>Install: tap Share, then Add to Home Screen.</p>
        <button type="button" onClick={dismiss}>
          Dismiss
        </button>
      </div>
    );
  }

  return null;
}
