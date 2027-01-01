import { useT } from '../../i18n/useT';

/**
 * Floating voice mute. Muting stops the voice only: the tick is never muted.
 * Placed by CSS in the illustration zone corner, out of the flow, so it never
 * shifts the layout. The icon shape (waves or a cross) shows the state, not
 * only the colour.
 */
export default function MuteToggle({
  muted,
  onToggle,
}: {
  muted: boolean;
  onToggle: () => void;
}) {
  const t = useT();
  return (
    <button
      type="button"
      className="mute-toggle"
      aria-pressed={muted}
      aria-label={t('muteVoice')}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />
        {muted ? (
          <path
            d="M15 9l6 6m0-6l-6 6"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <path
            d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </svg>
    </button>
  );
}
