import { useEffect, useRef } from 'react';
import { getTicker } from '../../audio/ticker';
import type { CprNode } from '../../data/schema';
import { useReducedMotion } from '../../animation/useReducedMotion';
import { useT } from '../../i18n/useT';
import { cprRate, type CprCounter } from './player';

/**
 * Calls `onBeat` once per `periodMs` while `running`. The first beat comes one
 * full period after `running` turns true, so a compression is never counted with no
 * lead-in. Each beat is scheduled from the start time (not from the previous timeout), so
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
 * Rhythm aid for a `cpr` node: one counter and one pulse. The beat starts when
 * the step is shown (audio was unlocked by the Start tap), uses the midpoint of
 * the node's rateMin and rateMax, and stops after the node's compressions. The
 * primary Next button then takes the user on. With reduced motion the pulse is
 * not drawn and the counter still works.
 */
export default function CprAid({
  node,
  counter,
  onBeat,
}: {
  node: CprNode;
  counter: CprCounter;
  onBeat: () => void;
}) {
  const t = useT();
  const reduced = useReducedMotion();
  const ticker = getTicker();
  useEffect(() => ticker.resume(), [ticker]);

  const periodMs = 60000 / cprRate(node);
  const running = counter.count < node.compressions;

  useBeat(running, periodMs, () => {
    ticker.tick();
    onBeat();
  });

  return (
    <div className="cpr-aid" aria-live="off">
      {!reduced && (
        <span
          className={`cpr-pulse${running ? ' cpr-pulse-on' : ''}`}
          style={{ ['--beat' as string]: `${periodMs}ms` }}
          aria-hidden="true"
        />
      )}
      <span className="cpr-count">
        {t('cprCount', { n: counter.count, total: node.compressions })}
      </span>
    </div>
  );
}
