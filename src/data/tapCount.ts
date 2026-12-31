import { createPlayer, type PlayerState } from '../modes/protocol/player';
import type { ProtocolFile } from './schema';

/**
 * Minimal number of user taps from the Start tap to a terminal.
 *
 * A tap is: the Start tap (1), each Next, each decision answer and each exit
 * button. Steps skipped by `when` and decisions answered by `autoAnswer` cost
 * nothing, because the player never shows them. A CPR cycle counts once.
 */
export interface TapCounts {
  /** Choking unresolved, then unresponsive, then CPR, ending on a terminal. */
  cpr: number | null;
  /**
   * The object comes out after the first set: a recovered terminal reached
   * after a maneuver node (see MANEUVER_NODE_IDS) and without CPR.
   */
  recovered: number | null;
}

export interface TapOptions {
  /** Whole months of the profile, or null for an anonymous age group. */
  ageMonths: number | null;
  canCall: boolean;
}

/**
 * Ids of the nodes that perform the first maneuver set (back blows). Update
 * when the graph changes shape. Used to tell "object out after the first set"
 * from leaving early because the cough is effective.
 */
export const MANEUVER_NODE_IDS = ['back-blows', 'maneuver'];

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
      const viaManeuver =
        item.viaManeuver || MANEUVER_NODE_IDS.includes(node.id);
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
      const actions =
        node.kind === 'decision'
          ? node.options.map(
              (_, option) => ({ type: 'answer', option }) as const,
            )
          : ([{ type: 'next' }] as const);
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
