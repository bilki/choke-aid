import {
  autoAnswerTarget,
  type CprNode,
  type ProtocolFile,
  type ProtocolNode,
} from '../../data/schema';

/** Counter of a CPR aid for one `cpr` node. All numbers come from the node. */
export interface CprCounter {
  /** `compress` counts pushes, `breathe` waits for the helper to give breaths. */
  phase: 'compress' | 'breathe';
  /** Compressions done in the current cycle, 0 to `compressions`. */
  count: number;
  /** Finished cycles (compressions plus breaths). */
  cycles: number;
}

export const INITIAL_CPR: CprCounter = {
  phase: 'compress',
  count: 0,
  cycles: 0,
};

/** One compression beat. Ignored while waiting for breaths. */
export function cprBeat(
  c: CprCounter,
  node: Pick<CprNode, 'compressions' | 'breaths'>,
): CprCounter {
  if (c.phase !== 'compress') return c;
  const count = c.count + 1;
  if (count < node.compressions) return { ...c, count };
  // Cycle of compressions complete.
  if (node.breaths > 0) return { phase: 'breathe', count, cycles: c.cycles };
  // Compression only: the next cycle starts at once.
  return { phase: 'compress', count: 0, cycles: c.cycles + 1 };
}

/** The helper gave the breaths: next cycle. */
export function cprBreathsDone(c: CprCounter): CprCounter {
  if (c.phase !== 'breathe') return c;
  return { phase: 'compress', count: 0, cycles: c.cycles + 1 };
}

/**
 * Compressions per minute used for the metronome: the midpoint of the node's
 * rateMin and rateMax, so the beat sits inside the recommended range.
 */
export function cprRate(node: Pick<CprNode, 'rateMin' | 'rateMax'>): number {
  return (node.rateMin + node.rateMax) / 2;
}

export interface PlayerState {
  /** Visited node ids, current last. Auto answered decisions are never in it. */
  history: string[];
  /** Whole months of the active profile, or null for an anonymous age group. */
  ageMonths: number | null;
  /** Whether the user can call the emergency number. Frozen for the run. */
  canCall: boolean;
  cpr: CprCounter;
}

/** Options of one run, fixed when the run starts. */
export interface RunOptions {
  ageMonths: number | null;
  /** Defaults to true. */
  canCall?: boolean;
}

export type PlayerAction =
  | { type: 'answer'; option: number }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'restart' }
  | { type: 'cprBeat' }
  | { type: 'cprBreathsDone' };

export interface Player {
  nodes: Map<string, ProtocolNode>;
  initial(opts: RunOptions): PlayerState;
  reduce(state: PlayerState, action: PlayerAction): PlayerState;
}

const whenFor = (canCall: boolean) => (canCall ? 'can-call' : 'cannot-call');

/** Pure state machine over a protocol graph. */
export function createPlayer(file: ProtocolFile): Player {
  const nodes = new Map(file.graph.nodes.map((n) => [n.id, n]));
  const entry = file.graph.entry;

  // Skips decisions that the profile's age already answers and steps whose
  // `when` does not match the run's phone answer.
  const resolve = (
    id: string,
    ageMonths: number | null,
    canCall: boolean,
  ): string => {
    let current = id;
    for (let i = 0; i < nodes.size; i++) {
      const node = nodes.get(current);
      if (!node) break;
      if (node.kind === 'step' && node.when && node.when !== whenFor(canCall)) {
        current = node.next;
        continue;
      }
      const target = autoAnswerTarget(node, ageMonths);
      if (target === null) break;
      current = target;
    }
    return current;
  };

  const initial = ({ ageMonths, canCall = true }: RunOptions): PlayerState => ({
    history: [resolve(entry, ageMonths, canCall)],
    ageMonths,
    canCall,
    cpr: INITIAL_CPR,
  });

  const go = (state: PlayerState, next: string): PlayerState =>
    nodes.has(next)
      ? {
          ...state,
          history: [
            ...state.history,
            resolve(next, state.ageMonths, state.canCall),
          ],
          cpr: INITIAL_CPR,
        }
      : state;

  const reduce = (state: PlayerState, action: PlayerAction): PlayerState => {
    const node = nodes.get(state.history[state.history.length - 1]);
    if (!node) return state;
    switch (action.type) {
      case 'answer':
        return node.kind === 'decision' && node.options[action.option]
          ? go(state, node.options[action.option].next)
          : state;
      case 'next':
        return node.kind === 'step' || node.kind === 'cpr'
          ? go(state, node.next)
          : state;
      case 'back':
        return state.history.length > 1
          ? { ...state, history: state.history.slice(0, -1), cpr: INITIAL_CPR }
          : state;
      case 'restart':
        return initial({
          ageMonths: state.ageMonths,
          canCall: state.canCall,
        });
      case 'cprBeat':
        return node.kind === 'cpr'
          ? { ...state, cpr: cprBeat(state.cpr, node) }
          : state;
      case 'cprBreathsDone':
        return node.kind === 'cpr'
          ? { ...state, cpr: cprBreathsDone(state.cpr) }
          : state;
    }
  };

  return { nodes, initial, reduce };
}
