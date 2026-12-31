import { useT } from './i18n/useT';

/**
 * A sheet: bottom anchored with a grabber on narrow screens, a centred card on
 * wide ones (see .modal in components.css). It is not draggable: the grabber
 * is only the platform cue, Continue is the one way out.
 */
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
        <span className="modal-grabber" aria-hidden="true" />
        <h2 id="disclaimer-title">{t('disclaimerTitle')}</h2>
        <p>{t('disclaimerBody')}</p>
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={onAccept}
          autoFocus
        >
          {t('disclaimerContinue')}
        </button>
      </div>
    </div>
  );
}
