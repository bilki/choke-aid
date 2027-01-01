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
  await page.evaluate(async () => {
    // Lazy frames load as they come into view; scroll through once.
    const step = window.innerHeight / 2;
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 20));
    }
    window.scrollTo(0, 0);
  });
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
        await audit(page, `guide ${band} ${scheme}`);
      });
    }
    for (const country of ['UK', 'ES'] as const) {
      test(`country ${country}`, async ({ page }) => {
        await openGuide(page, 'older', country);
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

test('steps are numbered storyboard panels with loaded frames', async ({
  page,
}) => {
  await openGuide(page, 'infant');
  const panels = page.locator('.guide-step');
  expect(await panels.count()).toBeGreaterThan(3);
  const art = page.locator('.guide-step .guide-panel-art img');
  expect(await art.count()).toBeGreaterThan(2);
  for (const img of await art.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth))
      .toBeGreaterThan(0);
    const box = await img.boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(4 / 3, 1);
  }
  // Frame first, then text, in reading order.
  const first = panels.first();
  const imgTop = (await first.locator('img').boundingBox())!.y;
  const textTop = (await first.locator('.guide-step-body').boundingBox())!.y;
  expect(imgTop).toBeLessThan(textTop);
});

test('the guide animates, and is still under reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGuide(page, 'infant');
  const running = () =>
    page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === 'running')
          .length,
    );
  expect(await running()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGuide(page, 'infant');
  expect(await running()).toBe(0);
});
