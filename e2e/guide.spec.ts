import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { seed, setScale } from './layoutKit';

const BANDS = ['infant', 'child', 'older'] as const;
const SECTIONS = [
  'recognise',
  'act',
  'rhythm',
  'dont',
  'country',
  'sources',
] as const;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa'];

async function openGuide(page: Page, band: string, country = 'US') {
  await seed(page, country);
  await page.goto(`/choke-aid/#/guide?band=${band}`);
  await page.reload();
  await expect(page.locator('.guide')).toBeVisible();
  await expect(page.locator('.guide-hero-title')).toBeVisible();
}

/** Scrolls to the bottom in steps so every reveal fires. */
async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    const max = document.documentElement.scrollHeight;
    for (let y = 0; y <= max; y += step) {
      window.scrollTo(0, y);
      document.querySelectorAll('.guide *').forEach((e) => {
        if (e.scrollTop) e.scrollTop = e.scrollHeight;
      });
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
}

async function audit(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    nodes: v.nodes.map((n) => `${n.target.join(' ')}: ${n.failureSummary}`),
  }));
  expect(summary, `axe violations on ${label}`).toEqual([]);
}

/** Elements wider than the viewport or a scrollable page. */
async function overflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const bad: string[] = [];
    if (document.documentElement.scrollWidth > vw)
      bad.push(`page scrollWidth ${document.documentElement.scrollWidth}`);
    for (const e of document.querySelectorAll('.guide *')) {
      if (e.closest('svg') && e.tagName !== 'svg') continue;
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      // Clipped or scrolled by an ancestor that itself fits is not overflow.
      let clipped = false;
      for (
        let a = e.parentElement;
        a && a !== document.body;
        a = a.parentElement
      ) {
        if (getComputedStyle(a).overflowX === 'visible') continue;
        const ar = a.getBoundingClientRect();
        if (ar.left >= -1 && ar.right <= vw + 1) clipped = true;
        break;
      }
      if (clipped) continue;
      if (r.right > vw + 1 || r.left < -1)
        bad.push(
          `${e.tagName}.${(e.getAttribute('class') ?? '').slice(0, 40)} ${Math.round(r.left)}..${Math.round(r.right)} of ${vw}`,
        );
    }
    return bad.slice(0, 10);
  });
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`guide axe: ${scheme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
    });
    for (const band of BANDS) {
      test(`band ${band}`, async ({ page }) => {
        await openGuide(page, band);
        await revealAll(page);
        await audit(page, `guide ${band} ${scheme}`);
      });
    }
    for (const country of ['UK', 'ES'] as const) {
      test(`country ${country}`, async ({ page }) => {
        await openGuide(page, 'older', country);
        await revealAll(page);
        await audit(page, `guide ${country} ${scheme}`);
      });
    }
  });
}

test('deep links select the band and scroll to the section', async ({
  page,
}) => {
  await seed(page, 'US');
  for (const section of SECTIONS) {
    await page.goto(`/choke-aid/#/guide?band=child&section=${section}`);
    await page.reload();
    const el = page.locator(`#guide-${section}`);
    await expect(el).toHaveCount(1);
    await expect(page.locator('[role=radio][aria-checked=true]')).toHaveCount(
      1,
    );
    await expect
      .poll(() => el.evaluate((e) => e.getBoundingClientRect().top < 400))
      .toBe(true);
  }
});

const VIEWPORTS = [
  { w: 360, h: 640 },
  { w: 390, h: 844 },
  { w: 412, h: 915 },
  { w: 640, h: 360 },
  { w: 844, h: 390 },
];

for (const vp of VIEWPORTS) {
  for (const scale of [100, 130, 160]) {
    test(`no horizontal overflow ${vp.w}x${vp.h} at ${scale}%`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width: vp.w, height: vp.h });
      const problems: string[] = [];
      for (const [band, country] of [
        ['infant', 'US'],
        ['older', 'ES'],
        ['child', 'UK'],
      ] as const) {
        await openGuide(page, band, country);
        await setScale(page, scale);
        await revealAll(page);
        problems.push(
          ...(await overflow(page)).map((p) => `${band}/${country}: ${p}`),
        );
      }
      expect(problems).toEqual([]);
    });
  }
}

test('guide loads offline after the first visit', async ({ page, context }) => {
  await seed(page, 'US');
  await page.goto('/choke-aid/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.goto('/choke-aid/#/guide?band=infant');
  await page.reload();
  await expect(page.locator('.guide-hero-title')).toBeVisible();
  await expect(page.locator('.guide-step').first()).toBeVisible();
  await expect(page.locator('.guide-hero-call')).toHaveAttribute(
    'href',
    'tel:911',
  );
});

const animations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === 'running')
      .map((a) => (a as CSSAnimation).animationName)
      .filter(Boolean),
  );

test('animations run with no motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGuide(page, 'infant');
  await page.waitForTimeout(500);
  const names = new Set<string>();
  // Looping art plays while it is on screen, so sample down the page.
  for (const y of [0, 600, 1400, 2200, 3000, 3800]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(250);
    (await animations(page)).forEach((n) => names.add(n));
  }
  expect(names.has('guide-rise') || names.has('guide-float')).toBe(true);
  const loops = [...names].filter((n) => n.startsWith('ga-'));
  expect(loops.length, `looping art: ${[...names].join(',')}`).toBeGreaterThan(
    2,
  );
});

test('animations are off and content is readable under reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGuide(page, 'older');
  await page.waitForTimeout(300);
  for (const y of [0, 800, 1800, 2800]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(150);
    expect(await animations(page)).toEqual([]);
  }
  const state = await page.evaluate(() => {
    const el = (s: string) => document.querySelector(s) as HTMLElement | null;
    const hero = el('.guide-hero-title');
    const names = [...document.querySelectorAll('.guide *')]
      .map((e) => getComputedStyle(e).animationName)
      .filter((n) => n !== 'none');
    const hidden = [...document.querySelectorAll('[data-reveal]')].filter(
      (e) => Number(getComputedStyle(e).opacity) < 1,
    ).length;
    return {
      hero: hero ? getComputedStyle(hero).opacity : null,
      names,
      hidden,
    };
  });
  expect(state.hero).toBe('1');
  expect(state.hidden).toBe(0);
  expect(state.names.length).toBe(0);
  await expect(page.locator('.guide-step').last()).toBeVisible();
});

test('content is visible without IntersectionObserver', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    // @ts-expect-error removing the API for the test
    delete window.IntersectionObserver;
  });
  await openGuide(page, 'infant');
  const hidden = await page.evaluate(
    () =>
      [...document.querySelectorAll('[data-reveal]')].filter(
        (e) => Number(getComputedStyle(e).opacity) < 0.99,
      ).length,
  );
  expect(hidden).toBe(0);
});
