import { useEffect, useMemo, useRef, useState } from 'react';
import { Ticker } from '../../audio/ticker';
import type { CprNode } from '../../data/schema';
import { useReducedMotion } from '../../animation/useReducedMotion';
import { useT } from '../../i18n/useT';
import { cprRate, type CprCounter } from './player';

/**
 * Calls `onBeat` once per `periodMs` while `running`. The first beat comes one
 * full period after `running` turns true, so Start, Resume and the return from
 * the breaths prompt never count a compression with no lead-in. Each
 * beat is scheduled from the start time (not from the previous timeout), so
 * timer lateness does not accumulate. Beats missed while the page was frozen
 * are skipped, not replayed in a burst.
 */
export function useBeat(
  running: boolean,
  periodMs: number,
  onBeat: () => void,
): void {
  const cb = useRef(onBeat);
  useEffect(() => {
    cb.current = onBeat;
  });
  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    let n = 0;
    let id: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const elapsed = Date.now() - start;
      n = Math.max(n + 1, Math.ceil(elapsed / periodMs));
      id = setTimeout(step, Math.max(0, start + n * periodMs - Date.now()));
    };
    const step = () => {
      cb.current();
      schedule();
    };
    schedule();
    return () => clearTimeout(id);
  }, [running, periodMs]);
}

/**
 * Rhythm aid for a `cpr` node. Every number (compressions, breaths, rate)
 * comes from the node. The beat uses the midpoint of rateMin and rateMax, shown
 * as "about" with the node's range next to it.
 */
export default function CprAid({
  node,
  counter,
  onBeat,
  onBreathsDone,
}: {
  node: CprNode;
  counter: CprCounter;
  onBeat: () => void;
  onBreathsDone: () => void;
}) {
  const t = useT();
  const reduced = useReducedMotion();
  const [running, setRunning] = useState(false);
  const [tickMuted, setTickMuted] = useState(false);
  const ticker = useMemo(() => new Ticker(), []);
  const tickMutedRef = useRef(tickMuted);
  useEffect(() => {
    tickMutedRef.current = tickMuted;
  });
  useEffect(() => () => ticker.close(), [ticker]);

  const rate = cprRate(node);
  const periodMs = 60000 / rate;
  const breathing = counter.phase === 'breathe';

  useBeat(running && !breathing, periodMs, () => {
    if (!tickMutedRef.current) ticker.tick();
    onBeat();
  });

  const startLabel = running
    ? t('cprPause')
    : counter.count > 0 || counter.cycles > 0
      ? t('cprResume')
      : t('cprStart');

  return (
    <div className="cpr-aid">
      <div className="cpr-display" aria-live="off">
        {!reduced && (
          <span
            className={`cpr-pulse${running && !breathing ? ' cpr-pulse-on' : ''}`}
            style={{ ['--beat' as string]: `${periodMs}ms` }}
            aria-hidden="true"
          />
        )}
        <span className="cpr-count">
          {breathing
            ? t('cprBreaths', { n: node.breaths })
            : t('cprCount', { n: counter.count, total: node.compressions })}
        </span>
      </div>
      <p className="cpr-meta">
        {t('cprRate', { n: rate, min: node.rateMin, max: node.rateMax })}.{' '}
        {t('cprCycle', { n: counter.cycles + 1 })}
      </p>
      {breathing ? (
        <button
          type="button"
          className="big-button big-button-primary"
          onClick={() => {
            ticker.resume();
            onBreathsDone();
          }}
        >
          {t('cprBreathsDone')}
        </button>
      ) : (
        <button
          type="button"
          className="big-button big-button-primary"
          onClick={() => {
            ticker.resume();
            setRunning((r) => !r);
          }}
        >
          {startLabel}
        </button>
      )}
      <button
        type="button"
        className="big-button big-button-secondary"
        aria-pressed={tickMuted}
        onClick={() => setTickMuted((m) => !m)}
      >
        {t('cprTickMute')}
      </button>
    </div>
  );
}
