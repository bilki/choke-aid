import type { CprNode } from '../../data/schema';
import { useT } from '../../i18n/useT';
import { LoopAid, LoopMeta } from './ManeuverScreen';
import type { CprCounter } from './player';

/**
 * Counter of the automatic CPR: "n of 30" while compressing, the number of
 * breaths while breathing, and the cycle and elapsed time under it. The
 * number changing is the beat indicator; nothing moves. It only shows state:
 * `CprScreen` runs the clock and the ticks.
 */
export default function CprAid({
  node,
  counter,
  elapsedMs,
}: {
  node: CprNode;
  counter: CprCounter;
  elapsedMs: number;
}) {
  const t = useT();
  const breathing = counter.phase === 'breaths';
  return (
    <LoopAid
      className={breathing ? 'loop-breaths' : ''}
      count={
        breathing
          ? t('cprBreaths', { n: node.breaths })
          : t('cprCount', { n: counter.count, total: node.compressions })
      }
      meta={<LoopMeta cycle={counter.cycle} ms={elapsedMs} />}
    />
  );
}
