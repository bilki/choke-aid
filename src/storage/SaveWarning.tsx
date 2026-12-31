import { useT } from '../i18n/useT';
import { useStore } from './store';

/**
 * Inline, non-modal and dismissible. Rendered only in Home and Settings,
 * never in Protocol mode, and it sits in normal page flow so it cannot cover
 * the emergency bar.
 */
export default function SaveWarning() {
  const t = useT();
  const { saveError, saveErrorDismissed, dismissSaveError } = useStore();
  if (!saveError || saveErrorDismissed) return null;
  return (
    <div className="update-toast save-warning" role="status">
      <span>{t('saveErrorMessage')}</span>
      <button type="button" onClick={dismissSaveError}>
        {t('saveErrorDismiss')}
      </button>
    </div>
  );
}
