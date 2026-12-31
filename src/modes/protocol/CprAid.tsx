import { useReducedMotion } from '../../animation/useReducedMotion';
import type { CprNode } from '../../data/schema';
import { useT } from '../../i18n/useT';
import { LoopAid, LoopMeta } from './ManeuverScreen';
import { cprRate, type CprCounter } from './player';

/**
 * Counter of the automatic CPR: "n of 30" in one pulse while compressing, the
 * number of breaths while breathing, and the cycle and elapsed time under it.
 * It only shows state: `CprScreen` runs the clock and the ticks. With reduced
 * motion the pulse is not drawn and the counter stays.
 */
export default function CprAid({
  node,
  counter,
  elapsedMs,
  running,
}: {
  node: CprNode;
  counter: CprCounter;
  elapsedMs: number;
  /** Compressions are being counted (not waiting for the voice). */
  running: boolean;
}) {
  const t = useT();
  const reduced = useReducedMotion();
  const periodMs = 60000 / cprRate(node);
  const breathing = counter.phase === 'breaths';
  return (
    <LoopAid
      className={breathing ? 'loop-breaths' : ''}
      ring={
        reduced ? null : (
          <span
            className={`cpr-pulse${running && !breathing ? ' cpr-pulse-on' : ''}${breathing ? ' cpr-pulse-hold' : ''}`}
            style={{ ['--beat' as string]: `${periodMs}ms` }}
            aria-hidden="true"
          />
        )
      }
      count={
        breathing
          ? t('cprBreaths', { n: node.breaths })
          : t('cprCount', { n: counter.count, total: node.compressions })
      }
      meta={<LoopMeta cycle={counter.cycle} ms={elapsedMs} />}
    />
  );
}
