import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { StepAnimation } from '../../animation/StepAnimation';
import { clipUrl } from '../../audio/manifest';
import { useVoice } from '../../audio/useVoice';
import { getVoicePlayer } from '../../audio/voice';
import type { ProtocolAgeGroup, ProtocolFile } from '../../data/schema';
import type { Country } from '../../domain/countries';
import { useT } from '../../i18n/useT';
import CprAid from './CprAid';
import { createPlayer } from './player';

/** One protocol step per screen: animation, text, rhythm aid, actions. */
export default function Player({
  file,
  country,
  group,
  ageMonths,
  canCall,
  onLeave,
}: {
  file: ProtocolFile;
  country: Country;
  group: ProtocolAgeGroup;
  /** Age of the picked profile, or null when none (anonymous age group). */
  ageMonths: number | null;
  /** The run's phone answer. Fixed for the run. */
  canCall: boolean;
  /** Back to the start screen (Start over). */
  onLeave: () => void;
}) {
  const t = useT();
  const player = useMemo(() => createPlayer(file), [file]);
  const [state, dispatch] = useReducer(
    player.reduce,
    { ageMonths, canCall },
    player.initial,
  );
  // The history the restart confirmation was opened on. Every move builds a
  // new history, so the confirmation closes on any move, even back onto a
  // step that was shown before.
  const [confirmingAt, setConfirmingAt] = useState<string[] | null>(null);

  const nodeId = state.history[state.history.length - 1];
  const node = player.nodes.get(nodeId);
  const first = state.history.length === 1;
  const confirmingRestart = confirmingAt === state.history;

  useVoice(nodeId, clipUrl(country, group, nodeId));

  // Warm the clips this step can lead to, so the next step starts at once.
  // Targets are resolved like a real move, so a skipped step is not warmed.
  const upcoming = player.upcoming(state).join('|');
  useEffect(() => {
    getVoicePlayer().preload(
      [nodeId, ...(upcoming ? upcoming.split('|') : [])].map((id) =>
        clipUrl(country, group, id),
      ),
    );
  }, [country, group, nodeId, upcoming]);

  // Move focus to the step text on mount (after Start) and on every step
  // change, so a screen reader announces the new step.
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [nodeId]);

  if (!node) return null;

  return (
    <div className="player">
      <div className="player-info">
        <div className="player-media">
          <StepAnimation id={node.animation} />
        </div>
        <div className="player-text">
          <div aria-live="polite" aria-atomic="true">
            <h3
              ref={headingRef}
              tabIndex={-1}
              className={`step-text step-${node.kind}`}
            >
              {node.text}
            </h3>
            {node.note && <p className="step-note">{node.note}</p>}
          </div>
        </div>
      </div>
      <div className="player-controls">
        {node.kind === 'cpr' && (
          <CprAid
            key={node.id}
            node={node}
            counter={state.cpr}
            onBeat={() => dispatch({ type: 'cprBeat' })}
          />
        )}
        <div className="player-actions">
          {node.kind === 'decision' &&
            node.options.map((o, i) => (
              <button
                key={o.label}
                type="button"
                className="big-button big-button-primary"
                onClick={() => dispatch({ type: 'answer', option: i })}
              >
                {o.label}
              </button>
            ))}
          {(node.kind === 'step' || node.kind === 'cpr') && (
            <button
              type="button"
              className="big-button big-button-primary"
              onClick={() => dispatch({ type: 'next' })}
            >
              {t('next')}
            </button>
          )}
          {node.kind === 'terminal' && (
            <button
              type="button"
              className="big-button big-button-primary"
              onClick={onLeave}
            >
              {t('startOver')}
            </button>
          )}
        </div>
        <div className="player-secondary">
          {!first && (
            <button
              type="button"
              className="big-button big-button-secondary"
              onClick={() => dispatch({ type: 'back' })}
            >
              <span aria-hidden="true">&larr; </span>
              {t('back')}
            </button>
          )}
          {node.kind !== 'terminal' &&
            (confirmingRestart ? (
              <div
                className="restart-confirm"
                role="group"
                aria-label={t('restartAsk')}
              >
                <span>{t('restartAsk')}</span>
                <button
                  type="button"
                  className="restart-button"
                  onClick={onLeave}
                >
                  {t('restartConfirm')}
                </button>
                <button
                  type="button"
                  className="restart-button"
                  onClick={() => setConfirmingAt(null)}
                >
                  {t('restartCancel')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="restart-button"
                onClick={first ? onLeave : () => setConfirmingAt(state.history)}
              >
                {t('startOver')}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
