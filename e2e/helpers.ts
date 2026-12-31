import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

export type Country = 'US' | 'UK' | 'ES';

const FILES: Record<Country, string> = {
  US: 'us/infant.en',
  UK: 'uk/infant.en',
  ES: 'es/infant.es',
};

interface FlowNode {
  id: string;
  kind: 'step' | 'decision' | 'cpr' | 'terminal' | 'maneuver';
  text: string;
  note?: string;
  next?: string;
  /** Phone precondition: the run asks nothing, so e2e runs with a phone. */
  when?: 'can-call' | 'cannot-call';
  options?: { label: string; next: string }[];
  breathPhase?: { text: string };
  /** Maneuver and cpr nodes leave only by these two exit buttons, in order. */
  exits?: Record<string, { label: string; next: string }>;
}

/** Loads the protocol graph of a file under src/data/protocols. */
export function graphOf(path: string) {
  const file = JSON.parse(readFileSync(path, 'utf8'));
  const nodes = new Map<string, FlowNode>(
    (file.graph.nodes as FlowNode[]).map((n) => [n.id, n]),
  );
  return { entry: file.graph.entry as string, nodes };
}

/** Loads the infant protocol graph of a country. */
export function infantGraph(country: Country) {
  return graphOf(`src/data/protocols/${FILES[country]}.json`);
}

/** The player skips the steps of the other phone answer. */
function shown(nodes: Map<string, FlowNode>, id: string, canCall = true) {
  let cur = id;
  for (let i = 0; i < nodes.size; i++) {
    const n = nodes.get(cur);
    const skip = canCall ? 'cannot-call' : 'can-call';
    if (n?.kind === 'step' && n.when === skip && n.next) cur = n.next;
    else break;
  }
  return cur;
}

function successors(
  nodes: Map<string, FlowNode>,
  n: FlowNode,
  canCall: boolean,
): { to: string; option?: number; exit?: number }[] {
  if (n.exits)
    return Object.values(n.exits).map((e, i) => ({
      to: shown(nodes, e.next, canCall),
      exit: i,
    }));
  if (n.kind === 'decision')
    return (n.options ?? []).map((o, i) => ({
      to: shown(nodes, o.next, canCall),
      option: i,
    }));
  return n.next ? [{ to: shown(nodes, n.next, canCall) }] : [];
}

export interface Move {
  id: string;
  option?: number;
  /** Index of the exit button on a maneuver or cpr node. */
  exit?: number;
  to: string;
}

/**
 * Shortest list of moves from one node to the first node matching `goal`.
 * A move leaves node `id` (by option `option` on a decision, by exit button
 * `exit` on a loop) and arrives at `to`.
 */
export function pathTo(
  nodes: Map<string, FlowNode>,
  from: string,
  goal: (n: FlowNode) => boolean,
  canCall = true,
): Move[] {
  const prev = new Map<string, Move>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const id = queue.shift()!;
    const node = nodes.get(id)!;
    if (id !== from && goal(node)) {
      const out: Move[] = [];
      let cur = id;
      while (cur !== from) {
        const p = prev.get(cur)!;
        out.unshift(p);
        cur = p.id;
      }
      return out;
    }
    for (const s of successors(nodes, node, canCall)) {
      if (seen.has(s.to)) continue;
      seen.add(s.to);
      prev.set(s.to, { id, option: s.option, exit: s.exit, to: s.to });
      queue.push(s.to);
    }
  }
  throw new Error('no path');
}

/** A baby of about 3 months in the given country. */
export async function seedInfant(page: Page, country: Country) {
  const d = new Date();
  d.setMonth(d.getMonth() - 3);
  await page.addInitScript(
    ([c, year, month]) => {
      if (!localStorage.getItem('choke-aid:v1:data')) {
        localStorage.setItem(
          'choke-aid:v1:data',
          JSON.stringify({
            version: 1,
            country: c,
            profiles: [
              {
                id: 'p1',
                name: 'Baby',
                birthYear: year,
                birthMonth: month,
                createdAt: new Date().toISOString(),
              },
            ],
            lastUsedProfileId: 'p1',
          }),
        );
      }
    },
    [country, d.getFullYear(), d.getMonth() + 1] as const,
  );
}

/** Taps the primary start button of the protocol start screen (phone: yes). */
export async function startRun(page: Page) {
  await page.locator('.start-who button').first().click();
}

/** True for the two hands free screens, which have exit buttons and no Next. */
export const isLoop = (n: FlowNode) => !!n.exits;

/** Waits until the player shows `node`. */
export async function expectNode(page: Page, node: FlowNode) {
  if (isLoop(node))
    await expect(page.locator('.exit-button').first()).toBeVisible();
  else await expect(page.locator('.step-text')).toHaveText(node.text);
}

/** Taps the button of `move` on the node it leaves. */
export async function takeMove(page: Page, node: FlowNode, move: Move) {
  if (isLoop(node)) {
    await page.locator('.exit-button').nth(move.exit!).click();
  } else if (node.kind === 'decision') {
    await page.locator('.player-actions button').nth(move.option!).click();
  } else {
    await page.getByRole('button', { name: /^(Next|Siguiente)$/ }).click();
  }
}
