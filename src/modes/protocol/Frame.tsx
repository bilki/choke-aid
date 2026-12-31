import type { ReactNode, RefObject } from 'react';
import { StepAnimation } from '../../animation/StepAnimation';

/**
 * The one screen layout of every protocol step: animation (shrinks first),
 * text and notes, an optional counter, the answer buttons, then the small
 * Back / Start over row. The mute toggle floats in the animation corner.
 */
export default function Frame({
  kind,
  animation,
  text,
  notes,
  headingRef,
  toggle,
  aid,
  actions,
  exits = false,
  secondary,
}: {
  kind: string;
  animation: string;
  text: string;
  notes: string[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  toggle: ReactNode;
  aid?: ReactNode;
  actions: ReactNode;
  /** Two half screen exit buttons, filling the action area. */
  exits?: boolean;
  secondary: ReactNode;
}) {
  return (
    <div className={`player${exits ? ' player-hands-free' : ''}`}>
      <div className="player-info">
        {/* Floats in the animation corner, out of the flow. */}
        {toggle}
        <div className="player-media">
          <StepAnimation id={animation} />
        </div>
        <div className="player-text">
          {/* Changes with the action or phase, never with a count. */}
          <div aria-live="polite" aria-atomic="true">
            <h3
              ref={headingRef}
              tabIndex={-1}
              className={`step-text step-${kind}`}
            >
              {text}
            </h3>
            {notes.map((n) => (
              <p key={n} className="step-note">
                {n}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="player-controls">
        {aid}
        <div className={`player-actions${exits ? ' player-exits' : ''}`}>
          {actions}
        </div>
        <div className="player-secondary">{secondary}</div>
      </div>
    </div>
  );
}

/** The two exit buttons of a loop screen, one half of the action area each. */
export function ExitButtons({
  recovered,
  other,
}: {
  recovered: { label: string; onClick: () => void };
  other: { label: string; onClick: () => void };
}) {
  return (
    <>
      <button
        type="button"
        className="big-button big-button-primary exit-button exit-recovered"
        onClick={recovered.onClick}
      >
        {recovered.label}
      </button>
      <button
        type="button"
        className="big-button exit-button exit-other"
        onClick={other.onClick}
      >
        {other.label}
      </button>
    </>
  );
}
