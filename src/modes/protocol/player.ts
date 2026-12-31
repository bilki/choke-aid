import {
  autoAnswerTarget,
  nodeSuccessors,
  type CprNode,
  type ManeuverNode,
  type ProtocolFile,
  type ProtocolNode,
} from '../../data/schema';

/**
 * Counter of a CPR aid for one `cpr` node. All numbers come from the node.
 * The automatic cycle (`cprTick`) goes compressions, breaths, compressions
 * again, and never stops by itself.
 */
export interface CprCounter {
  /** Compressions counted in this cycle, 0 to `compressions`. */
  count: number;
  phase: 'compressions' | 'breaths';
  /** Cycle number, starting at 1. Grows without limit while nobody taps. */
  cycle: number;
  /**
   * True once the lone rescuer cue became due (`node.cue`, no phone). It is
   * set at a phase change and stays set. The cue starts nothing.
   */
  cueDue: boolean;
}

export const INITIAL_CPR: CprCounter = {
  count: 0,
  phase: 'compressions',
  cycle: 1,
  cueDue: false,
};

/** State of the repeated actions of a `maneuver` node. */
export interface LoopState {
  /** Index into `node.actions`. */
  actionIndex: number;
  /** `setup`: positioning of the action, `count`: counting repetitions. */
  step: 'setup' | 'count';
  /** Index into the action's `setup` list, while `step` is `setup`. */
  setupIndex: number;
  /** Repetitions counted in the action, 0 to `count`. */
  repetition: number;
  /** Pass number through all actions, starting at 1. Grows while nobody taps. */
  cycle: number;
}

/** Entry state of a loop: the first action, at its setup when it has one. */
export function loopStart(node: Pick<ManeuverNode, 'actions'>): LoopState {
  return enter(node, 0, 1);
}

function enter(
  node: Pick<ManeuverNode, 'actions'>,
  actionIndex: number,
  cycle: number,
): LoopState {
  const hasSetup = !!node.actions[actionIndex]?.setup?.length;
  return {
    actionIndex,
    step: hasSetup ? 'setup' : 'count',
    setupIndex: 0,
    repetition: 0,
    cycle,
  };
}

/** One counting step. It stops at the action's `count`; `loopAdvance` moves on. */
export function loopTick(
  l: LoopState,
  node: Pick<ManeuverNode, 'actions'>,
): LoopState {
  const action = node.actions[l.actionIndex];
  if (!action || l.step !== 'count' || l.repetition >= action.count) return l;
  return { ...l, repetition: l.repetition + 1 };
}

/**
 * Ends the current part: the next setup step, then the counting of the
 * action, then the next action. After the last action the loop starts over at
 * the first action with the cycle number raised. It never ends by itself.
 */
export function loopAdvance(
  l: LoopState,
  node: Pick<ManeuverNode, 'actions'>,
): LoopState {
  const action = node.actions[l.actionIndex];
  if (!action) return l;
  if (l.step === 'setup') {
    const nextSetup = l.setupIndex + 1;
    return nextSetup < (action.setup?.length ?? 0)
      ? { ...l, setupIndex: nextSetup }
      : { ...l, step: 'count', setupIndex: 0, repetition: 0 };
  }
  return l.actionIndex + 1 < node.actions.length
    ? enter(node, l.actionIndex + 1, l.cycle)
    : enter(node, 0, l.cycle + 1);
}

/**
 * One tick of the automatic CPR cycle. Compressions count up one per tick.
 * The tick after the last compression starts the breath phase, the tick that
 * ends the breath phase starts the next cycle. `elapsedMs` is the CPR time
 * so far, used for the lone rescuer cue.
 */
export function cprTick(
  c: CprCounter,
  node: Pick<CprNode, 'compressions' | 'cue'>,
  elapsedMs: number,
  canCall: boolean,
): CprCounter {
  if (c.phase === 'breaths') {
    return { ...c, phase: 'compressions', count: 0, cycle: c.cycle + 1 };
  }
  if (c.count < node.compressions) return { ...c, count: c.count + 1 };
  const due =
    !!node.cue && !canCall && elapsedMs >= node.cue.afterSeconds * 1000;
  return { ...c, phase: 'breaths', cueDue: c.cueDue || due };
}

/**
 * One compression beat. Ignored once the compressions are all counted and in
 * the breath phase. Prefer `cprTick`, which also runs the phases.
 */
export function cprBeat(
  c: CprCounter,
  node: Pick<CprNode, 'compressions'>,
): CprCounter {
  return c.phase !== 'compressions' || c.count >= node.compressions
    ? c
    : { ...c, count: c.count + 1 };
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
  /** Loop of the current `maneuver` node, or null on any other node. */
  loop: LoopState | null;
  /**
   * Milliseconds on the current node, added by `elapse` actions from the
   * caller's clock. The reducer has no timers of its own.
   */
  elapsedMs: number;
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
  /** One automatic CPR tick (see `cprTick`). */
  | { type: 'cprTick' }
  /** One counting step of a maneuver loop (see `loopTick`). */
  | { type: 'loopTick' }
  /** The current loop part is done (see `loopAdvance`). */
  | { type: 'loopAdvance' }
  /** Leaves a maneuver or cpr node by one of its exit buttons. */
  | { type: 'exit'; exit: 'recovered' | 'unresponsive' | 'helpArrives' }
  /** Time passed on the current node. */
  | { type: 'elapse'; ms: number };

export interface Player {
  nodes: Map<string, ProtocolNode>;
  initial(opts: RunOptions): PlayerState;
  reduce(state: PlayerState, action: PlayerAction): PlayerState;
  /**
   * Ids of the nodes the current step can lead to, resolved like a real move
   * (skipped `when` steps and auto answered decisions are passed through).
   */
  upcoming(state: PlayerState): string[];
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

  // Per node state when a node is shown: a loop for a maneuver, else none.
  const fresh = (id: string) => {
    const n = nodes.get(id);
    return {
      cpr: INITIAL_CPR,
      loop: n?.kind === 'maneuver' ? loopStart(n) : null,
      elapsedMs: 0,
    };
  };

  const initial = ({ ageMonths, canCall = true }: RunOptions): PlayerState => {
    const id = resolve(entry, ageMonths, canCall);
    return { history: [id], ageMonths, canCall, ...fresh(id) };
  };

  const go = (state: PlayerState, next: string): PlayerState => {
    if (!nodes.has(next)) return state;
    const id = resolve(next, state.ageMonths, state.canCall);
    return { ...state, history: [...state.history, id], ...fresh(id) };
  };

  const reduce = (state: PlayerState, action: PlayerAction): PlayerState => {
    const node = nodes.get(state.history[state.history.length - 1]);
    if (!node) return state;
    switch (action.type) {
      case 'answer':
        return node.kind === 'decision' && node.options[action.option]
          ? go(state, node.options[action.option].next)
          : state;
      case 'next':
        return node.kind === 'step' ? go(state, node.next) : state;
      case 'back': {
        if (state.history.length < 2) return state;
        const history = state.history.slice(0, -1);
        return {
          ...state,
          history,
          ...fresh(history[history.length - 1]),
        };
      }
      case 'restart':
        return initial({
          ageMonths: state.ageMonths,
          canCall: state.canCall,
        });
      case 'cprBeat':
        return node.kind === 'cpr'
          ? { ...state, cpr: cprBeat(state.cpr, node) }
          : state;
      case 'cprTick':
        return node.kind === 'cpr'
          ? {
              ...state,
              cpr: cprTick(state.cpr, node, state.elapsedMs, state.canCall),
            }
          : state;
      case 'loopTick':
        return node.kind === 'maneuver' && state.loop
          ? { ...state, loop: loopTick(state.loop, node) }
          : state;
      case 'loopAdvance':
        return node.kind === 'maneuver' && state.loop
          ? { ...state, loop: loopAdvance(state.loop, node) }
          : state;
      case 'exit':
        if (node.kind === 'maneuver' && action.exit in node.exits) {
          const e = node.exits[action.exit as keyof typeof node.exits];
          return go(state, e.next);
        }
        if (node.kind === 'cpr' && action.exit in node.exits) {
          const e = node.exits[action.exit as keyof typeof node.exits];
          return go(state, e.next);
        }
        return state;
      case 'elapse':
        return (node.kind === 'maneuver' || node.kind === 'cpr') &&
          action.ms > 0
          ? { ...state, elapsedMs: state.elapsedMs + action.ms }
          : state;
    }
  };

  const upcoming = (state: PlayerState): string[] => {
    const node = nodes.get(state.history[state.history.length - 1]);
    if (!node || node.kind === 'terminal') return [];
    const targets = nodeSuccessors(node);
    return targets
      .filter((id) => nodes.has(id))
      .map((id) => resolve(id, state.ageMonths, state.canCall));
  };

  return { nodes, initial, reduce, upcoming };
}
