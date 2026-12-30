import { useT } from './i18n/useT';

export default function DisclaimerModal({
  onAccept,
}: {
  onAccept: () => void;
}) {
  const t = useT();
  return (
    <div className="modal-backdrop">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-title"
      >
        <h2 id="disclaimer-title">{t('disclaimerTitle')}</h2>
        <p>{t('disclaimerBody')}</p>
        <button
          type="button"
          className="big-button"
          onClick={onAccept}
          autoFocus
        >
          {t('disclaimerContinue')}
        </button>
      </div>
    </div>
  );
}
