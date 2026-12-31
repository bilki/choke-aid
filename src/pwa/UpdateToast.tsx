import { useSyncExternalStore } from 'react';
import { useT } from '../i18n/useT';
import {
  applyUpdate,
  dismissUpdate,
  getUpdateState,
  subscribeUpdate,
} from './updates';

/** In normal page flow under the title, so it never covers protocol buttons or the emergency bar. */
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
