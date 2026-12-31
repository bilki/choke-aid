import { useEffect, useRef } from 'react';
import { useT } from '../../i18n/useT';

/**
 * Inline confirmation that replaces the Back and Start over row of a loop or
 * CPR screen. It is not modal: the loop keeps running underneath and every
 * other control stays usable. "Stay" is the default focus and the primary
 * button. Escape or Stay cancels, Leave goes back. role alertdialog makes
 * screen readers announce the question when it appears.
 */
export default function BackConfirm({
  onStay,
  onLeave,
}: {
  onStay: () => void;
  onLeave: () => void;
}) {
  const t = useT();
  const stay = useRef<HTMLButtonElement>(null);
  const stayRef = useRef(onStay);
  useEffect(() => {
    stayRef.current = onStay;
  });

  useEffect(() => {
    stay.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stayRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      className="back-confirm"
      role="alertdialog"
      aria-labelledby="back-confirm-ask"
    >
      <span id="back-confirm-ask" className="back-confirm-ask">
        {t('backAsk')}
      </span>
      <button
        ref={stay}
        type="button"
        className="big-button big-button-primary back-confirm-stay"
        onClick={onStay}
      >
        {t('backStay')}
      </button>
      <button
        type="button"
        className="restart-button back-confirm-leave"
        onClick={onLeave}
      >
        {t('backLeave')}
      </button>
    </div>
  );
}
