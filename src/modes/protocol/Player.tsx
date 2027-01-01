import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { clipUrl } from '../../audio/manifest';
import { useVoice } from '../../audio/useVoice';
import { getVoicePlayer } from '../../audio/voice';
import type { ProtocolAgeGroup, ProtocolFile } from '../../data/schema';
import type { Country } from '../../domain/countries';
import { useT } from '../../i18n/useT';
import Icon from '../../ui/Icon';
import BackConfirm from './BackConfirm';
import CprScreen from './CprScreen';
import Frame from './Frame';
import ManeuverScreen from './ManeuverScreen';
import MuteToggle from './MuteToggle';
import { createPlayer } from './player';

/** One protocol step per screen: illustration, text, rhythm aid, actions. */
export default function Player({
  file,
  country,
  group,
  ageMonths,
  canCall,
  muted,
  onToggleMute,
  onLeave,
}: {
  file: ProtocolFile;
  country: Country;
  group: ProtocolAgeGroup;
  /** Age of the picked profile, or null when none (anonymous age group). */
  ageMonths: number | null;
  /** The run's phone answer. Fixed for the run. */
  canCall: boolean;
  /** Voice mute of the run, kept by the protocol view. */
  muted: boolean;
  onToggleMute: () => void;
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
  // Same idea for leaving a loop or CPR screen with Back: the question lives
  // on that history, and the loop keeps running while it is open.
  const [backAt, setBackAt] = useState<string[] | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const focusBack = useRef(false);

  const nodeId = state.history[state.history.length - 1];
  const node = player.nodes.get(nodeId);
  const first = state.history.length === 1;
  const confirmingRestart = confirmingAt === state.history;

  const loopNode = node?.kind === 'maneuver' || node?.kind === 'cpr';
  const confirmingBack = loopNode && backAt === state.history;
  useVoice(nodeId, clipUrl(country, group, nodeId), !loopNode);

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

  // After Stay or Escape the focus returns to the Back button.
  useEffect(() => {
    if (focusBack.current && !confirmingBack) {
      focusBack.current = false;
      backRef.current?.focus({ preventScroll: true });
    }
  });

  if (!node) return null;

  const toggle = <MuteToggle muted={muted} onToggle={onToggleMute} />;
  const stay = () => {
    focusBack.current = true;
    setBackAt(null);
  };
  const secondary = confirmingBack ? (
    <BackConfirm
      onStay={stay}
      onLeave={() => {
        setBackAt(null);
        dispatch({ type: 'back' });
      }}
    />
  ) : (
    <>
      {!first && (
        <button
          ref={backRef}
          type="button"
          className="big-button big-button-secondary"
          onClick={() =>
            loopNode ? setBackAt(state.history) : dispatch({ type: 'back' })
          }
        >
          <span aria-hidden="true" className="icon-slot">
            <Icon name="chevronLeft" size={18} />
          </span>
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
            <button type="button" className="restart-button" onClick={onLeave}>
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
    </>
  );

  // The loop screens run their own clock and voice, keyed by the node.
  if (node.kind === 'maneuver') {
    return (
      <ManeuverScreen
        key={node.id}
        node={node}
        state={state}
        dispatch={dispatch}
        country={country}
        group={group}
        muted={muted}
        headingRef={headingRef}
        toggle={toggle}
        secondary={secondary}
      />
    );
  }
  if (node.kind === 'cpr') {
    return (
      <CprScreen
        key={node.id}
        node={node}
        state={state}
        dispatch={dispatch}
        country={country}
        group={group}
        headingRef={headingRef}
        toggle={toggle}
        secondary={secondary}
      />
    );
  }

  return (
    <Frame
      kind={node.kind}
      art={{
        animation: node.animation,
        band: group,
        country,
        nodeId: node.id,
        role: 'step',
      }}
      text={node.text}
      notes={node.note ? [node.note] : []}
      headingRef={headingRef}
      toggle={toggle}
      actions={
        <>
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
          {node.kind === 'step' && (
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
        </>
      }
      secondary={secondary}
    />
  );
}
