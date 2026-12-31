import {
  createPlayer,
  type PlayerAction,
  type PlayerState,
} from '../modes/protocol/player';
import type { ProtocolFile } from './schema';

/**
 * Minimal number of user taps from the Start tap to a terminal.
 *
 * A tap is: the Start tap (1), each Next, each decision answer and each exit
 * button (a maneuver loop and the automatic CPR have only exit buttons).
 * Steps skipped by `when` and decisions answered by `autoAnswer` cost
 * nothing, because the player never shows them. Loop passes and CPR cycles
 * need no taps and are not counted.
 */
export interface TapCounts {
  /** Choking unresolved, then unresponsive, then CPR, ending on a terminal. */
  cpr: number | null;
  /**
   * The object comes out after the first set: a recovered terminal reached
   * after the first maneuver (a `maneuver` node, or the back blows step of the
   * older graph) and without CPR.
   */
  recovered: number | null;
}

export interface TapOptions {
  /** Whole months of the profile, or null for an anonymous age group. */
  ageMonths: number | null;
  canCall: boolean;
}

/**
 * Whether a node performs the first maneuver set (back blows): a `maneuver`
 * node, or the `back-blows` step of the graph before loops. Used to tell
 * "object out after the first set" from leaving early because the cough is
 * effective.
 */
const isManeuver = (node: { id: string; kind: string }) =>
  node.kind === 'maneuver' || node.id === 'back-blows';

/** Breadth first search over the player, so every move is a real player action. */
export function countTaps(file: ProtocolFile, opts: TapOptions): TapCounts {
  const player = createPlayer(file);
  const result: TapCounts = { cpr: null, recovered: null };
  interface Item {
    state: PlayerState;
    viaCpr: boolean;
    viaManeuver: boolean;
  }
  const idOf = (s: PlayerState) => s.history[s.history.length - 1];
  const key = (i: Item) => `${idOf(i.state)}|${i.viaCpr}|${i.viaManeuver}`;
  let frontier: Item[] = [
    { state: player.initial(opts), viaCpr: false, viaManeuver: false },
  ];
  const seen = new Set(frontier.map(key));
  let taps = 1; // the Start tap
  while (
    frontier.length &&
    (result.cpr === null || result.recovered === null)
  ) {
    const nextFrontier: Item[] = [];
    for (const item of frontier) {
      const node = player.nodes.get(idOf(item.state));
      if (!node) continue;
      const viaCpr = item.viaCpr || node.kind === 'cpr';
      const viaManeuver = item.viaManeuver || isManeuver(node);
      if (node.kind === 'terminal') {
        if (viaCpr && result.cpr === null) result.cpr = taps;
        if (
          viaManeuver &&
          !viaCpr &&
          node.outcome === 'recovered' &&
          result.recovered === null
        ) {
          result.recovered = taps;
        }
        continue;
      }
      const actions: PlayerAction[] =
        node.kind === 'decision'
          ? node.options.map((_, option) => ({ type: 'answer', option }))
          : node.kind === 'maneuver' || node.kind === 'cpr'
            ? Object.keys(node.exits).map((exit) => ({
                type: 'exit',
                exit: exit as 'recovered' | 'unresponsive' | 'helpArrives',
              }))
            : [{ type: 'next' }];
      for (const action of actions) {
        const state = player.reduce(item.state, action);
        const next = { state, viaCpr, viaManeuver };
        if (state === item.state || seen.has(key(next))) continue;
        seen.add(key(next));
        nextFrontier.push(next);
      }
    }
    frontier = nextFrontier;
    taps++;
  }
  return result;
}

/** Representative profile age in months for each protocol age group. */
export const REPRESENTATIVE_MONTHS = { infant: 6, child: 36, older: 120 };
