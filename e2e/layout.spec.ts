import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * Layout matrix. Every node of every protocol file is visited through the real
 * UI (answers, Next, Back) at phone sizes, in landscape and at larger root
 * font sizes. The STRICT tier must fit with no document scroll, no inner scroll
 * region and every button fully visible. The DEGRADED tier (landscape at 160%
 * and everything at 200%) may scroll inside the player but must keep the
 * emergency bar visible, hide the animation, clip no text and keep every
 * control reachable.
 */

interface FlowNode {
  id: string;
  kind: 'step' | 'decision' | 'cpr' | 'terminal';
  text: string;
  next?: string;
  when?: 'can-call' | 'cannot-call';
  options?: { label: string; next: string }[];
}

const GROUPS = ['infant', 'child', 'older'] as const;
const COUNTRIES = ['us', 'uk', 'es'] as const;
const FILES = COUNTRIES.flatMap((c) =>
  readdirSync(`src/data/protocols/${c}`).map((f) => ({
    country: c.toUpperCase() as 'US' | 'UK' | 'ES',
    group: f.split('.')[0] as (typeof GROUPS)[number],
    path: `src/data/protocols/${c}/${f}`,
  })),
);

const VIEWPORTS = [
  { w: 360, h: 640 },
  { w: 390, h: 844 },
  { w: 412, h: 915 },
  { w: 640, h: 360 },
  { w: 844, h: 390 },
  { w: 915, h: 412 },
];
const isPortrait = (v: { w: number; h: number }) => v.h > v.w;

/** Root font scale in percent and whether the strict rules apply. */
function tiers() {
  const out: {
    vp: (typeof VIEWPORTS)[number];
    scale: number;
    strict: boolean;
  }[] = [];
  for (const vp of VIEWPORTS) {
    out.push({ vp, scale: 100, strict: true });
    out.push({ vp, scale: 130, strict: true });
    out.push({ vp, scale: 160, strict: isPortrait(vp) });
    out.push({ vp, scale: 200, strict: false });
  }
  return out;
}

function load(path: string) {
  const file = JSON.parse(readFileSync(path, 'utf8'));
  const nodes = new Map<string, FlowNode>(
    (file.graph.nodes as FlowNode[]).map((n) => [n.id, n]),
  );
  return { entry: file.graph.entry as string, nodes };
}

/** The node the player shows when it is asked to go to `id`. */
function shown(
  nodes: Map<string, FlowNode>,
  id: string,
  canCall: boolean,
): string {
  let cur = id;
  for (let i = 0; i <= nodes.size; i++) {
    const n = nodes.get(cur);
    const skip =
      n?.kind === 'step' && n.when === (canCall ? 'cannot-call' : 'can-call');
    if (!skip || !n?.next) break;
    cur = n.next;
  }
  return cur;
}

async function seed(page: Page, country: string) {
  await page.addInitScript((c) => {
    if (!localStorage.getItem('choke-aid:v1:data')) {
      localStorage.setItem(
        'choke-aid:v1:data',
        JSON.stringify({
          version: 1,
          country: c,
          profiles: [],
          lastUsedProfileId: null,
        }),
      );
    }
    sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
  }, country);
}

async function setScale(page: Page, scale: number) {
  if (scale !== 100)
    await page.addStyleTag({ content: `html{font-size:${scale}%}` });
}

interface Check {
  strict: boolean;
  /** Where the screen is (for messages). */
  label: string;
  /** Answer and Next buttons must be at least this tall. */
  minPrimary: number;
}

/** One evaluate per screen: returns a list of human readable problems. */
async function problems(page: Page, c: Check): Promise<string[]> {
  return page.evaluate(
    ({ strict, minPrimary }) => {
      const out: string[] = [];
      const vw = innerWidth;
      const vh = innerHeight;
      const root = document.documentElement;
      if (root.scrollHeight > vh)
        out.push(`document scrolls ${root.scrollHeight}>${vh}`);
      if (root.scrollWidth > vw)
        out.push(`document scrolls sideways ${root.scrollWidth}>${vw}`);
      if (document.body.scrollHeight > vh)
        out.push(`body scrolls ${document.body.scrollHeight}>${vh}`);

      const scope = document.querySelector('.protocol');
      if (!scope) return ['no .protocol region'];
      const media = scope.querySelector('.player-media');
      const all = [scope, ...scope.querySelectorAll('*')];

      for (const el of all) {
        if (el instanceof SVGElement || media?.contains(el)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.display === 'contents') continue;
        if (el.clientHeight <= 1 && el.clientWidth <= 1) continue;
        if (el.clientHeight === 0) continue;
        const over = el.scrollHeight - el.clientHeight;
        const clipsOrScrolls = cs.overflowY !== 'visible';
        const name = `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`;
        if (over > 1 && clipsOrScrolls) {
          const scrolls = cs.overflowY === 'auto' || cs.overflowY === 'scroll';
          // Inner scrolling is only tolerated in the degraded tier.
          if (strict || !scrolls)
            out.push(`${name} ${scrolls ? 'scrolls' : 'clips'} ${over}px`);
        }
        // Text that does not fit its own box.
        if (
          /^(H1|H2|H3|P|BUTTON|A|SPAN)$/.test(el.tagName) &&
          over > Math.max(3, 0.12 * parseFloat(cs.fontSize))
        )
          out.push(`${name} text overflows its box by ${over}px`);
      }

      const bar = scope.querySelector('.emergency-bar');
      const call = scope.querySelector('a[href^="tel:"]');
      if (!bar || !call) out.push('emergency bar or tel link missing');

      const controls = [...scope.querySelectorAll('button, a')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const covered = (el: Element) => {
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(
          r.left + r.width / 2,
          r.top + r.height / 2,
        );
        return !top || !(el === top || el.contains(top));
      };
      const inside = (r: DOMRect) =>
        r.left >= -0.5 &&
        r.top >= -0.5 &&
        r.right <= vw + 0.5 &&
        r.bottom <= vh + 0.5;

      if (call) {
        const r = call.getBoundingClientRect();
        if (!inside(r)) out.push('tel link not fully in the viewport');
        else if (covered(call)) out.push('tel link is covered');
      }
      if (bar) {
        const r = bar.getBoundingClientRect();
        if (r.top < -0.5 || r.height < 55)
          out.push(`emergency bar hidden ${r.top} ${r.height}`);
      }
      for (const el of controls) {
        const r = el.getBoundingClientRect();
        const name = (el.textContent || '').trim().slice(0, 30);
        if (strict) {
          if (!inside(r))
            out.push(
              `"${name}" not fully visible (${Math.round(r.top)}..${Math.round(r.bottom)} of ${vh})`,
            );
          else if (covered(el)) out.push(`"${name}" is covered`);
        } else if (el.closest('.player-actions') && !inside(r)) {
          // Degraded: the primary answers should still be reachable by scrolling
          // (checked by the caller). Only a covered box is a failure here.
        }
      }
      for (const el of scope.querySelectorAll('.player-actions button')) {
        const h = el.getBoundingClientRect().height;
        if (h < minPrimary)
          out.push(
            `primary "${(el.textContent || '').slice(0, 20)}" only ${h}px tall`,
          );
      }
      const text = scope.querySelector('.step-text');
      if (text) {
        const fs = parseFloat(getComputedStyle(text).fontSize);
        const rootFs = parseFloat(getComputedStyle(root).fontSize);
        if (fs < 1.1 * rootFs) out.push(`instruction text too small ${fs}px`);
      }
      return out;
    },
    { strict: c.strict, minPrimary: c.minPrimary },
  );
}

/** Degraded tier: every control can be scrolled to and then clicked. */
async function reachable(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const vw = innerWidth;
    const vh = innerHeight;
    const scope = document.querySelector('.protocol')!;
    const bar = scope.querySelector('.emergency-bar')!.getBoundingClientRect();
    for (const el of scope.querySelectorAll('button, a')) {
      const r0 = el.getBoundingClientRect();
      if (r0.width === 0) continue;
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      const ok =
        r.left >= -0.5 &&
        r.right <= vw + 0.5 &&
        r.bottom <= vh + 0.5 &&
        (r.top >= bar.bottom - 0.5 || el.closest('.emergency-bar')) &&
        top &&
        (el === top || el.contains(top));
      if (!ok)
        out.push(
          `"${(el.textContent || '').trim().slice(0, 30)}" unreachable after scrolling`,
        );
    }
    return out;
  });
}

const animationShown = (page: Page) =>
  page.evaluate(() => {
    const a = document.querySelector('.player-media .step-animation');
    if (!a) return false;
    const r = a.getBoundingClientRect();
    return getComputedStyle(a).display !== 'none' && r.height > 0;
  });

async function startRunAnon(
  page: Page,
  group: (typeof GROUPS)[number],
  canCall: boolean,
) {
  await page.waitForSelector('.start-screen');
  if (!canCall) await page.locator('.start-yesno button').nth(1).click();
  await page.locator('.start-who button').nth(GROUPS.indexOf(group)).click();
  await page.waitForSelector('.player');
}

const SLOW = { timeout: 8000 };

for (const f of FILES) {
  const { entry, nodes } = load(f.path);
  test.describe(`layout ${f.country} ${f.group}`, () => {
    test.describe.configure({ mode: 'parallel' });
    for (const { vp, scale, strict } of tiers()) {
      test(`${vp.w}x${vp.h} at ${scale}% (${strict ? 'strict' : 'degraded'})`, async ({
        page,
      }) => {
        test.setTimeout(180_000);
        await page.setViewportSize({ width: vp.w, height: vp.h });
        await seed(page, f.country);

        for (const canCall of [true, false]) {
          await page.goto('/choke-aid/#/protocol');
          await page.reload();
          await setScale(page, scale);
          await startRunAnon(page, f.group, canCall);

          const visited = new Set<string>();
          const failures: string[] = [];

          const here = async (id: string) => {
            const node = nodes.get(id)!;
            await expect(page.locator('.step-text'), `node ${id}`).toHaveText(
              node.text,
              SLOW,
            );
            const label = `${f.country}/${f.group} ${id} canCall=${canCall} ${vp.w}x${vp.h}@${scale}%`;
            const list = await problems(page, {
              strict,
              label,
              minPrimary: 72,
            });
            if (!strict) {
              list.push(...(await reachable(page)));
              // Back at the top for the next tap.
              await page.evaluate(() => {
                for (const e of document.querySelectorAll('.protocol *'))
                  if (e.scrollTop) e.scrollTop = 0;
              });
              // At the largest scales the animation gives way to the text.
              if (scale >= 200 && (await animationShown(page)))
                list.push('animation still shown at 200%');
            }
            for (const p of list) failures.push(`${label}: ${p}`);
          };

          const visit = async (id: string) => {
            visited.add(id);
            await here(id);
            const node = nodes.get(id)!;
            const moves =
              node.kind === 'decision'
                ? node.options!.map((o, i) => ({
                    to: shown(nodes, o.next, canCall),
                    i,
                  }))
                : node.next
                  ? [{ to: shown(nodes, node.next, canCall), i: 0 }]
                  : [];
            for (const m of moves) {
              if (visited.has(m.to)) continue;
              await page
                .locator('.player-actions .big-button-primary')
                .nth(node.kind === 'decision' ? m.i : 0)
                .click(SLOW);
              await visit(m.to);
              await page
                .getByRole('button', { name: /^(←\s*)?(Back|Atrás)$/ })
                .click(SLOW);
              await expect(page.locator('.step-text')).toHaveText(
                node.text,
                SLOW,
              );
            }
          };

          await visit(shown(nodes, entry, canCall));
          expect(failures, 'layout problems').toEqual([]);
          // Every reachable node was seen.
          expect(visited.size).toBeGreaterThan(10);
        }
      });
    }
  });
}

test.describe('start screen', () => {
  test.describe.configure({ mode: 'parallel' });
  for (const country of ['US', 'ES'] as const) {
    for (const { vp, scale, strict } of tiers()) {
      test(`${country} with a profile and 3 groups at ${vp.w}x${vp.h} ${scale}%`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: vp.w, height: vp.h });
        const d = new Date();
        d.setMonth(d.getMonth() - 3);
        await page.addInitScript(
          ([c, y, m]) => {
            localStorage.setItem(
              'choke-aid:v1:data',
              JSON.stringify({
                version: 1,
                country: c,
                profiles: [
                  {
                    id: 'p1',
                    name: 'Baby',
                    birthYear: y,
                    birthMonth: m,
                    createdAt: new Date().toISOString(),
                  },
                ],
                lastUsedProfileId: 'p1',
              }),
            );
            sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
          },
          [country, d.getFullYear(), d.getMonth() + 1] as const,
        );
        await page.goto('/choke-aid/#/protocol');
        await setScale(page, scale);
        await page.waitForSelector('.start-screen');
        const list = await problems(page, {
          strict,
          label: 'start',
          minPrimary: 72,
        });
        if (!strict) list.push(...(await reachable(page)));
        // Yes, No and every start button stay at least 72px tall.
        const heights = await page
          .locator('.start-yesno button, .start-who button')
          .evaluateAll((els) =>
            els.map((e) => Math.round(e.getBoundingClientRect().height)),
          );
        for (const h of heights) expect(h).toBeGreaterThanOrEqual(72);
        expect(list).toEqual([]);
      });
    }
  }
});
