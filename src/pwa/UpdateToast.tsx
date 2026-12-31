import { useSyncExternalStore } from 'react';
import { useT } from '../i18n/useT';
import {
  applyUpdate,
  dismissUpdate,
  getUpdateState,
  subscribeUpdate,
} from './updates';

/**
 * In normal page flow under the title. App.tsx does not mount it on the
 * protocol screen, so it can never cover or shift protocol buttons or the
 * emergency bar. Updates can still be applied from Settings.
 */
export default function UpdateToast() {
  const t = useT();
  const { toastVisible } = useSyncExternalStore(
    subscribeUpdate,
    getUpdateState,
  );
  if (!toastVisible) return null;
  return (
    <div className="update-toast" role="status">
      <span>{t('updateAvailable')}</span>
      <button type="button" onClick={applyUpdate}>
        {t('updateAction')}
      </button>
      <button type="button" onClick={dismissUpdate}>
        {t('updateDismiss')}
      </button>
    </div>
  );
}
