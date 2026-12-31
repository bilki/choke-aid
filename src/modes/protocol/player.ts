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
  cpr: CprCounter;
}

export type PlayerAction =
  | { type: 'answer'; option: number }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'restart' }
  | { type: 'setAgeMonths'; ageMonths: number | null }
  | { type: 'cprBeat' }
  | { type: 'cprBreathsDone' };

export interface Player {
  nodes: Map<string, ProtocolNode>;
  initial(ageMonths: number | null): PlayerState;
  reduce(state: PlayerState, action: PlayerAction): PlayerState;
}

/** Pure state machine over a protocol graph. */
export function createPlayer(file: ProtocolFile): Player {
  const nodes = new Map(file.graph.nodes.map((n) => [n.id, n]));
  const entry = file.graph.entry;

  // Skips decisions that the profile's age already answers.
  const resolve = (id: string, ageMonths: number | null): string => {
    let current = id;
    for (let i = 0; i < nodes.size; i++) {
      const node = nodes.get(current);
      const target = node ? autoAnswerTarget(node, ageMonths) : null;
      if (target === null) break;
      current = target;
    }
    return current;
  };

  const initial = (ageMonths: number | null): PlayerState => ({
    history: [resolve(entry, ageMonths)],
    ageMonths,
    cpr: INITIAL_CPR,
  });

  const go = (state: PlayerState, next: string): PlayerState =>
    nodes.has(next)
      ? {
          ...state,
          history: [...state.history, resolve(next, state.ageMonths)],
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
        return initial(state.ageMonths);
      case 'setAgeMonths':
        if (action.ageMonths === state.ageMonths) return state;
        // At the first step nothing was answered yet, so re-resolve it.
        return state.history.length === 1
          ? initial(action.ageMonths)
          : { ...state, ageMonths: action.ageMonths };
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
