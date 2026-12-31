import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
} from 'react';
import { useReducedMotion } from '../../animation/useReducedMotion';
import { clipUrl } from '../../audio/manifest';
import { getTicker } from '../../audio/ticker';
import { useVoiceSequence, useVoiceStatus } from '../../audio/useVoice';
import { getVoicePlayer } from '../../audio/voice';
import {
  clipId,
  type ManeuverNode,
  type ProtocolAgeGroup,
} from '../../data/schema';
import type { Country } from '../../domain/countries';
import { useT } from '../../i18n/useT';
import Frame, { ExitButtons } from './Frame';
import {
  COUNT_INTERVAL_MS,
  ELAPSED_INTERVAL_MS,
  SETUP_HOLD_MS,
  VOICE_WAIT_MAX_MS,
} from './pacing';
import type { PlayerAction, PlayerState } from './player';
import { useLoopClock, useVoiceWatchdog } from './useLoopClock';

/**
 * "Cycle 3, 1:20" as two parts, so a short screen can stack them beside the
 * counter.
 */
export function LoopMeta({ cycle, ms }: { cycle: number; ms: number }) {
  const t = useT();
  return (
    <>
      <span>{t('loopCycle', { n: cycle })},</span>{' '}
      <span>{formatClock(ms)}</span>
    </>
  );
}

/** m:ss of a number of milliseconds. */
export function formatClock(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Counter and cycle line of a hands free screen. The numbers are not a live
 * region: only an action change is announced (by the text above).
 */
export function LoopAid({
  count,
  ring,
  meta,
  className = '',
}: {
  className?: string;
  count: ReactNode;
  /** The pulse ring, drawn behind the count. Omit for none. */
  ring?: ReactNode;
  meta: ReactNode;
}) {
  return (
    <div className={`loop-aid ${className}`.trim()} aria-live="off">
      <div className="loop-count-wrap">
        {ring}
        <span className="loop-count">{count}</span>
      </div>
      <span className="loop-meta">{meta}</span>
    </div>
  );
}

/**
 * The choking loop: back blows, then thrusts, again and again. With no taps it
 * keeps going. A setup step ends when its voice clip ends (or after
 * SETUP_HOLD_MS without voice), then one soft tick per repetition. Ticks wait
 * while the voice speaks. Only the two exit buttons leave the loop.
 */
export default function ManeuverScreen({
  node,
  state,
  dispatch,
  country,
  group,
  muted,
  headingRef,
  toggle,
  secondary,
}: {
  node: ManeuverNode;
  state: PlayerState;
  dispatch: Dispatch<PlayerAction>;
  country: Country;
  group: ProtocolAgeGroup;
  muted: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  toggle: ReactNode;
  secondary: ReactNode;
}) {
  const t = useT();
  const reduced = useReducedMotion();
  const loop = state.loop;
  const action = loop ? node.actions[loop.actionIndex] : undefined;
  const status = useVoiceStatus();
  const heard = useRef(false);
  const partStart = useRef(0);

  const setup =
    loop && action && loop.step === 'setup'
      ? action.setup?.[loop.setupIndex]
      : undefined;
  const partKey = loop
    ? `${node.id}.${loop.cycle}.${loop.actionIndex}.${loop.step}.${loop.setupIndex}`
    : node.id;

  // One note per screen, so the screen never scrolls: the part's own note,
  // else the caution of the loop. The caution is voiced once per loop, the
  // first time it is shown.
  const own = setup ? setup.note : action?.note;
  const showCaution = !!node.caution && !!action && !own;
  const notes = own
    ? [own]
    : showCaution && node.caution
      ? [node.caution.text]
      : [];
  const [cautionPart, setCautionPart] = useState<string | null>(null);
  if (showCaution && cautionPart === null) setCautionPart(partKey);
  const voiceCaution = showCaution && cautionPart === partKey;

  const url = (id: string) => clipUrl(country, group, id);
  const urls =
    loop && action
      ? [
          setup
            ? url(clipId.setup(node.id, action.id, loop.setupIndex))
            : url(clipId.action(node.id, action.id)),
          voiceCaution ? url(clipId.caution(node.id)) : null,
        ]
      : [];
  useVoiceSequence(partKey, urls);

  // Warm the clips of this action and the next, so no part waits for the network.
  const preload = (() => {
    if (!loop) return '';
    const out: Array<string | null> = [];
    for (const i of [
      loop.actionIndex,
      (loop.actionIndex + 1) % node.actions.length,
    ]) {
      const a = node.actions[i];
      a.setup?.forEach((_, s) => out.push(url(clipId.setup(node.id, a.id, s))));
      out.push(url(clipId.action(node.id, a.id)));
    }
    out.push(url(clipId.caution(node.id)));
    return out.filter(Boolean).join('|');
  })();
  useEffect(() => {
    if (preload) getVoicePlayer().preload(preload.split('|'));
  }, [preload]);

  // A new part, or a mute: what the voice did and when the part began.
  useEffect(() => {
    heard.current = false;
    partStart.current = Date.now();
  }, [partKey, muted]);

  const setupPart = loop?.step === 'setup';

  // A voice that never ends must not stop the loop.
  useEffect(() => {
    if (status === 'playing') heard.current = true;
  }, [status, partKey]);
  useVoiceWatchdog(status === 'playing', partKey, VOICE_WAIT_MAX_MS, () =>
    getVoicePlayer().stop(),
  );

  // Setup: ends with the voice clip, or after SETUP_HOLD_MS without voice.
  useEffect(() => {
    if (!setupPart || status === 'playing') return;
    const wait =
      heard.current && status === 'idle'
        ? 0
        : Math.max(0, partStart.current + SETUP_HOLD_MS - Date.now());
    const id = setTimeout(() => dispatch({ type: 'loopAdvance' }), wait);
    return () => clearTimeout(id);
  }, [setupPart, status, partKey, dispatch]);

  // Counting: one soft tick per repetition, then on to the next action.
  useLoopClock({
    active: !!loop && !setupPart && status !== 'playing',
    delayMs: COUNT_INTERVAL_MS,
    runKey: loop?.repetition,
    anchorKey: partKey,
    onFire: () => {
      if (!loop || !action) return;
      if (loop.repetition < action.count) {
        getTicker().tick({ soft: true });
        dispatch({ type: 'loopTick' });
      } else {
        dispatch({ type: 'loopAdvance' });
      }
    },
  });

  // Elapsed time of the loop, from the real clock.
  const last = useRef(0);
  useEffect(() => {
    last.current = Date.now();
  }, []);
  useLoopClock({
    active: true,
    delayMs: ELAPSED_INTERVAL_MS,
    runKey: state.elapsedMs,
    anchorKey: 'elapsed',
    onFire: () => {
      const now = Date.now();
      dispatch({ type: 'elapse', ms: now - last.current });
      last.current = now;
    },
  });

  if (!loop || !action) return null;
  const shown = setup ?? action;
  return (
    <Frame
      kind="maneuver"
      animation={shown.animation}
      text={shown.text}
      notes={notes}
      headingRef={headingRef}
      toggle={toggle}
      exits
      aid={
        <LoopAid
          ring={
            !reduced && !setupPart && loop.repetition > 0 ? (
              <span
                key={loop.repetition}
                className="cpr-pulse cpr-pulse-once"
                aria-hidden="true"
              />
            ) : null
          }
          count={t('cprCount', { n: loop.repetition, total: action.count })}
          meta={<LoopMeta cycle={loop.cycle} ms={state.elapsedMs} />}
        />
      }
      actions={
        <ExitButtons
          recovered={{
            label: node.exits.recovered.label,
            onClick: () => dispatch({ type: 'exit', exit: 'recovered' }),
          }}
          other={{
            label: node.exits.unresponsive.label,
            onClick: () => dispatch({ type: 'exit', exit: 'unresponsive' }),
          }}
        />
      }
      secondary={secondary}
    />
  );
}
