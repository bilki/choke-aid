import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
} from 'react';
import { clipUrl } from '../../audio/manifest';
import { getTicker } from '../../audio/ticker';
import { useVoiceSequence, useVoiceStatus } from '../../audio/useVoice';
import { getVoicePlayer } from '../../audio/voice';
import { clipId, type CprNode, type ProtocolAgeGroup } from '../../data/schema';
import type { Country } from '../../domain/countries';
import CprAid from './CprAid';
import Frame, { ExitButtons } from './Frame';
import {
  BREATH_MAX_MS,
  BREATH_PHASE_MS,
  CPR_START_MAX_MS,
  ELAPSED_INTERVAL_MS,
  VOICE_WAIT_MAX_MS,
} from './pacing';
import { cprRate, type PlayerAction, type PlayerState } from './player';
import { useLoopClock, useVoiceWatchdog } from './useLoopClock';

/**
 * Automatic CPR: 30 compressions with one tick each at the midpoint rate, then
 * the breath phase, again and again, with no taps. The voice speaks the
 * instruction first (compressions start when it ends, or after
 * CPR_START_MAX_MS at the latest), then only at phase
 * changes. The breath phase lasts at least BREATH_PHASE_MS, until the voice is
 * done, and at most BREATH_MAX_MS. Only the two exit buttons leave CPR.
 */
export default function CprScreen({
  node,
  state,
  dispatch,
  country,
  group,
  headingRef,
  toggle,
  secondary,
}: {
  node: CprNode;
  state: PlayerState;
  dispatch: Dispatch<PlayerAction>;
  country: Country;
  group: ProtocolAgeGroup;
  headingRef: RefObject<HTMLHeadingElement | null>;
  toggle: ReactNode;
  secondary: ReactNode;
}) {
  const c = state.cpr;
  const voice = getVoicePlayer();
  const status = useVoiceStatus();
  const url = (id: string) => clipUrl(country, group, id);
  const breathing = c.phase === 'breaths';

  // The cue (lone rescuer, after a minute) is shown and voiced once, in the
  // breath phase in which it became due.
  const [cueCycle, setCueCycle] = useState<number | null>(null);
  if (c.cueDue && cueCycle === null) setCueCycle(c.cycle);
  const cueNow = !!node.cue && cueCycle === c.cycle && breathing;

  // Compressions wait for the opening instruction when the voice speaks it.
  const [willSpeak] = useState(
    () => voice.isUnlocked() && !voice.isMuted() && !!url(node.id),
  );
  const [heard, setHeard] = useState(false);
  if (status === 'playing' && !heard) setHeard(true);
  const [done, setDone] = useState(!willSpeak);
  const introOver =
    !willSpeak || status === 'unavailable' || (heard && status !== 'playing');
  if (introOver && !done) setDone(true);
  // Never wait long: a slow, stalled or blocked clip must not delay the
  // compressions. A clip still playing at the cap carries on over the soft
  // ticks and is replaced at the next phase change.
  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setDone(true), CPR_START_MAX_MS);
    return () => clearTimeout(id);
  }, [done]);
  const ready = done;

  const phaseKey = `${node.id}.${c.cycle}.${c.phase}`;
  const extra = cueNow
    ? clipId.cue(node.id)
    : c.cycle === 1
      ? node.breathCaution && clipId.breathCaution(node.id)
      : c.cycle === 2
        ? node.caution && clipId.caution(node.id)
        : null;
  const urls = breathing
    ? [url(clipId.breaths(node.id)), extra ? url(extra) : null]
    : c.cycle === 1
      ? [url(node.id)]
      : [];
  useVoiceSequence(phaseKey, urls);
  useVoiceWatchdog(status === 'playing', phaseKey, VOICE_WAIT_MAX_MS, () =>
    voice.stop(),
  );

  useEffect(() => {
    voice.preload(
      [
        node.id,
        clipId.breaths(node.id),
        clipId.breathCaution(node.id),
        clipId.caution(node.id),
        clipId.cue(node.id),
      ].map(url),
    );
    // url is stable for a country and group.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice, node.id, country, group]);

  // One tick per compression, from the node's rate. The tick after the last
  // compression only starts the breath phase and makes no sound.
  useLoopClock({
    active: ready && !breathing,
    delayMs: 60000 / cprRate(node),
    runKey: `${c.cycle}.${c.count}`,
    anchorKey: `cpr.${c.cycle}`,
    onFire: () => {
      if (c.count < node.compressions) {
        getTicker().tick({ soft: voice.getStatus() === 'playing' });
      }
      dispatch({ type: 'cprTick' });
    },
  });

  // Breath phase: at least BREATH_PHASE_MS, then until the voice is done, but
  // never over BREATH_MAX_MS.
  useEffect(() => {
    if (!ready || !breathing) return;
    const start = Date.now();
    let id: ReturnType<typeof setTimeout>;
    const check = () => {
      const elapsed = Date.now() - start;
      const busy = voice.getStatus() === 'playing';
      if (elapsed >= BREATH_MAX_MS || (elapsed >= BREATH_PHASE_MS && !busy)) {
        dispatch({ type: 'cprTick' });
        return;
      }
      id = setTimeout(
        check,
        elapsed < BREATH_PHASE_MS ? BREATH_PHASE_MS - elapsed : 100,
      );
    };
    id = setTimeout(check, BREATH_PHASE_MS);
    return () => clearTimeout(id);
  }, [ready, breathing, c.cycle, voice, dispatch]);

  // CPR time from the real clock, from the end of the opening instruction.
  const last = useRef(0);
  useEffect(() => {
    if (ready) last.current = Date.now();
  }, [ready]);
  useLoopClock({
    active: ready,
    delayMs: ELAPSED_INTERVAL_MS,
    runKey: state.elapsedMs,
    anchorKey: 'elapsed',
    onFire: () => {
      const now = Date.now();
      dispatch({ type: 'elapse', ms: now - last.current });
      last.current = now;
    },
  });

  const caution = node.caution?.text;
  const breathNote = cueNow
    ? node.cue?.text
    : c.cycle % 2 === 1
      ? (node.breathCaution?.text ?? caution)
      : (caution ?? node.breathCaution?.text);
  const notes = breathing
    ? [breathNote].filter((n): n is string => !!n)
    : node.note
      ? [node.note]
      : [];

  return (
    <Frame
      kind="cpr"
      art={{
        animation: breathing ? node.breathPhase.animation : node.animation,
        band: group,
        country,
        nodeId: node.id,
        role: 'action',
      }}
      text={breathing ? node.breathPhase.text : node.text}
      notes={notes}
      headingRef={headingRef}
      toggle={toggle}
      exits
      aid={<CprAid node={node} counter={c} elapsedMs={state.elapsedMs} />}
      actions={
        <ExitButtons
          recovered={{
            label: node.exits.recovered.label,
            onClick: () => dispatch({ type: 'exit', exit: 'recovered' }),
          }}
          other={{
            label: node.exits.helpArrives.label,
            onClick: () => dispatch({ type: 'exit', exit: 'helpArrives' }),
          }}
        />
      }
      secondary={secondary}
    />
  );
}
