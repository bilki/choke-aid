import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { StepAnimation } from '../../animation/StepAnimation';
import { clipUrl } from '../../audio/manifest';
import { useVoice } from '../../audio/useVoice';
import type { ProtocolAgeGroup, ProtocolFile } from '../../data/schema';
import type { Country } from '../../domain/countries';
import { useT } from '../../i18n/useT';
import CprAid from './CprAid';
import { createPlayer } from './player';

/** One protocol step per screen: animation, text, voice, rhythm aid, actions. */
export default function Player({
  file,
  country,
  group,
  ageMonths,
  onMidFlow,
}: {
  file: ProtocolFile;
  country: Country;
  group: ProtocolAgeGroup;
  /** Age of the active profile, or null when none (anonymous age group). */
  ageMonths: number | null;
  /** Reports whether the user has moved past the first step. */
  onMidFlow: (midFlow: boolean) => void;
}) {
  const t = useT();
  const player = useMemo(() => createPlayer(file), [file]);
  const [state, dispatch] = useReducer(
    player.reduce,
    ageMonths,
    player.initial,
  );
  const [confirmingRestart, setConfirmingRestart] = useState(false);

  // A profile that gets older may answer an age question: tell the reducer.
  useEffect(() => {
    dispatch({ type: 'setAgeMonths', ageMonths });
  }, [ageMonths]);

  const nodeId = state.history[state.history.length - 1];
  const node = player.nodes.get(nodeId);
  const midFlow = state.history.length > 1;
  useEffect(() => onMidFlow(midFlow), [midFlow, onMidFlow]);
  useEffect(() => () => onMidFlow(false), [onMidFlow]);

  const voice = useVoice(nodeId, clipUrl(country, group, nodeId));

  // Move focus to the step text on a step change (not on first render).
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastNode = useRef(nodeId);
  useEffect(() => {
    if (lastNode.current === nodeId) return;
    lastNode.current = nodeId;
    setConfirmingRestart(false);
    headingRef.current?.focus({ preventScroll: true });
  }, [nodeId]);

  if (!node) return null;

  const restart = () => {
    setConfirmingRestart(false);
    dispatch({ type: 'restart' });
  };

  return (
    <section aria-labelledby="protocol-title" className="player">
      <h2 id="protocol-title" className="protocol-title">
        {file.title}
      </h2>
      <div className="player-body">
        <div className="player-media">
          <StepAnimation id={node.animation} />
        </div>
        <div className="player-main">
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
          {node.kind === 'cpr' && (
            <CprAid
              key={node.id}
              node={node}
              counter={state.cpr}
              onBeat={() => dispatch({ type: 'cprBeat' })}
              onBreathsDone={() => dispatch({ type: 'cprBreathsDone' })}
            />
          )}
          <div
            className="voice-controls big-buttons row"
            role="group"
            aria-label={t('voiceControls')}
          >
            <button
              type="button"
              className="big-button big-button-secondary"
              onClick={voice.play}
            >
              {voice.unlocked ? t('voiceRepeat') : t('voicePlay')}
            </button>
            <button
              type="button"
              className="big-button big-button-secondary"
              aria-pressed={voice.muted}
              onClick={voice.toggleMute}
            >
              {t('voiceMute')}
            </button>
          </div>
          {voice.status === 'unavailable' && (
            <p className="voice-note">{t('voiceUnavailable')}</p>
          )}
        </div>
      </div>
      <div
        className="player-actions"
        role="group"
        aria-label={t('playerControls')}
      >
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
            onClick={restart}
          >
            {t('startOver')}
          </button>
        )}
        {midFlow && (
          <div className="player-secondary">
            <button
              type="button"
              className="big-button big-button-secondary"
              onClick={() => dispatch({ type: 'back' })}
            >
              <span aria-hidden="true">&larr; </span>
              {t('back')}
            </button>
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
                    onClick={restart}
                  >
                    {t('restartConfirm')}
                  </button>
                  <button
                    type="button"
                    className="restart-button"
                    onClick={() => setConfirmingRestart(false)}
                  >
                    {t('restartCancel')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="restart-button"
                  onClick={() => setConfirmingRestart(true)}
                >
                  {t('startOver')}
                </button>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
