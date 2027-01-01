import { readdirSync, readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

/**
 * Layout matrix. Every node of every protocol file is visited through the real
 * UI (answers, Next, Back) at phone sizes, in landscape and at larger root
 * font sizes. The STRICT tier must fit with no document scroll, no inner scroll
 * region and every button fully visible. The DEGRADED tier (landscape at 160%
 * and everything at 200%) may scroll inside the player but must keep the
 * emergency bar visible, hide the illustration, clip no text and keep every
 * control reachable.
 */

export interface FlowNode {
  id: string;
  kind: 'step' | 'decision' | 'cpr' | 'terminal' | 'maneuver';
  exits?: Record<string, { label: string; next: string }>;
  text: string;
  next?: string;
  when?: 'can-call' | 'cannot-call';
  options?: { label: string; next: string }[];
}

export const GROUPS = ['infant', 'child', 'older'] as const;
export const COUNTRIES = ['us', 'uk', 'es'] as const;
export const FILES = COUNTRIES.flatMap((c) =>
  readdirSync(`src/data/protocols/${c}`).map((f) => ({
    country: c.toUpperCase() as 'US' | 'UK' | 'ES',
    group: f.split('.')[0] as (typeof GROUPS)[number],
    path: `src/data/protocols/${c}/${f}`,
  })),
);

export const VIEWPORTS = [
  { w: 360, h: 640 },
  { w: 390, h: 844 },
  { w: 412, h: 915 },
  { w: 640, h: 360 },
  { w: 844, h: 390 },
  { w: 915, h: 412 },
];
export const isPortrait = (v: { w: number; h: number }) => v.h > v.w;

/** Root font scale in percent and whether the strict rules apply. */
export function tiers() {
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

export function load(path: string) {
  const file = JSON.parse(readFileSync(path, 'utf8'));
  const nodes = new Map<string, FlowNode>(
    (file.graph.nodes as FlowNode[]).map((n) => [n.id, n]),
  );
  return { entry: file.graph.entry as string, nodes };
}

/** The node the player shows when it is asked to go to `id`. */
export function shown(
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

export async function seed(page: Page, country: string) {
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

/**
 * Spanish strings and CI runner fonts are wider than the font of a developer
 * machine, so every run forces DejaVu Sans (one of the widest common fonts)
 * with generic fallbacks. The CI workflow installs fonts-dejavu-core because
 * the runner image does not have it; without it the stack silently falls back
 * to whatever sans-serif the machine resolves. Use WIDE_FONT=0 to keep the
 * default font. EXTRA_CSS appends more CSS to every page, for example
 * EXTRA_CSS='*{letter-spacing:0.05em !important}' to simulate a wider font.
 */
export const WIDE_FONT_CSS =
  "html,body,button,a,h1,h2,h3,p,span{font-family:'DejaVu Sans',Verdana,sans-serif !important}";

export async function setScale(page: Page, scale: number) {
  if (scale !== 100)
    await page.addStyleTag({ content: `html{font-size:${scale}%}` });
  if (process.env.WIDE_FONT !== '0') {
    await page.addStyleTag({ content: WIDE_FONT_CSS });
    if (process.env.EXTRA_CSS)
      await page.addStyleTag({ content: process.env.EXTRA_CSS });
    await page.evaluate(() => document.fonts.ready);
  }
}

export interface Check {
  strict: boolean;
  /** Where the screen is (for messages). */
  label: string;
  /** Answer and Next buttons must be at least this tall. */
  minPrimary: number;
}

/** One evaluate per screen: returns a list of human readable problems. */
export async function problems(page: Page, c: Check): Promise<string[]> {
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
export async function reachable(page: Page): Promise<string[]> {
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

export const illustrationShown = (page: Page) =>
  page.evaluate(() => {
    const a = document.querySelector('.player-media .step-illustration');
    if (!a) return false;
    const r = a.getBoundingClientRect();
    return getComputedStyle(a).display !== 'none' && r.height > 0;
  });

export async function startRunAnon(
  page: Page,
  group: (typeof GROUPS)[number],
  canCall: boolean,
) {
  await page.waitForSelector('.start-screen');
  if (!canCall) await page.locator('.start-yesno button').nth(1).click();
  await page.locator('.start-who button').nth(GROUPS.indexOf(group)).click();
  await page.waitForSelector('.player');
}

export const SLOW = { timeout: 8000 };
