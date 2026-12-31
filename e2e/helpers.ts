import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

export type Country = 'US' | 'UK' | 'ES';

const FILES: Record<Country, string> = {
  US: 'us/infant.en',
  UK: 'uk/infant.en',
  ES: 'es/infant.es',
};

interface FlowNode {
  id: string;
  kind: 'step' | 'decision' | 'cpr' | 'terminal';
  text: string;
  note?: string;
  next?: string;
  /** Phone precondition: the run asks nothing, so e2e runs with a phone. */
  when?: 'can-call' | 'cannot-call';
  options?: { label: string; next: string }[];
}

/** Loads the infant protocol graph of a country. */
export function infantGraph(country: Country) {
  const file = JSON.parse(
    readFileSync(`src/data/protocols/${FILES[country]}.json`, 'utf8'),
  );
  const nodes = new Map<string, FlowNode>(
    (file.graph.nodes as FlowNode[]).map((n) => [n.id, n]),
  );
  return { entry: file.graph.entry as string, nodes };
}

/** The player skips steps for the other phone answer (default: can call). */
function shown(nodes: Map<string, FlowNode>, id: string): string {
  let cur = id;
  for (let i = 0; i < nodes.size; i++) {
    const n = nodes.get(cur);
    if (n?.kind === 'step' && n.when === 'cannot-call' && n.next) cur = n.next;
    else break;
  }
  return cur;
}

function successors(
  nodes: Map<string, FlowNode>,
  n: FlowNode,
): { to: string; option?: number }[] {
  if (n.kind === 'decision')
    return (n.options ?? []).map((o, i) => ({
      to: shown(nodes, o.next),
      option: i,
    }));
  return n.next ? [{ to: shown(nodes, n.next) }] : [];
}

/**
 * Shortest list of moves from one node to the first node matching `goal`.
 * A move leaves node `id` (by option `option` on a decision) and arrives at `to`.
 */
export function pathTo(
  nodes: Map<string, FlowNode>,
  from: string,
  goal: (n: FlowNode) => boolean,
): { id: string; option?: number; to: string }[] {
  const prev = new Map<string, { id: string; option?: number; to: string }>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const id = queue.shift()!;
    const node = nodes.get(id)!;
    if (id !== from && goal(node)) {
      const out: { id: string; option?: number; to: string }[] = [];
      let cur = id;
      while (cur !== from) {
        const p = prev.get(cur)!;
        out.unshift(p);
        cur = p.id;
      }
      return out;
    }
    for (const s of successors(nodes, node)) {
      if (seen.has(s.to)) continue;
      seen.add(s.to);
      prev.set(s.to, { id, option: s.option, to: s.to });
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
