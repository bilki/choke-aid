import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { startRun } from './helpers';

const SEED = {
  version: 1,
  country: 'US',
  profiles: [],
  lastUsedProfileId: null,
};

async function seed(page: Page) {
  await page.addInitScript((data) => {
    if (!localStorage.getItem('choke-aid:v1:data')) {
      localStorage.setItem('choke-aid:v1:data', JSON.stringify(data));
    }
  }, SEED);
}

const VIEWPORTS = [
  { name: 'portrait phone', width: 390, height: 844 },
  { name: 'small portrait', width: 360, height: 640 },
  { name: 'landscape phone', width: 844, height: 390 },
  { name: 'small landscape', width: 640, height: 360 },
];

for (const scheme of ['light', 'dark'] as const) {
  for (const vp of VIEWPORTS) {
    test(`emergency bar never overlaps buttons: ${vp.name}, ${scheme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.emulateMedia({ colorScheme: scheme });
      await seed(page);
      // Direct deep link: no modal, nothing to dismiss.
      await page.goto('/choke-aid/#/protocol');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      const call = page.getByRole('link', { name: /Call 911/ });
      await expect(call).toBeVisible();
      await startRun(page);
      await expect(page.getByRole('status')).toHaveCount(0);

      const check = async () => {
        const bar = page.locator('.emergency-bar');
        const buttons = page.locator(
          '.player-actions button, .player-secondary button',
        );
        const n = await buttons.count();
        for (let i = 0; i < n; i++) {
          const b = buttons.nth(i);
          await b.scrollIntoViewIfNeeded();
          const bb = await bar.boundingBox();
          const rb = await b.boundingBox();
          if (!bb || !rb) throw new Error('no box');
          const overlap =
            rb.y < bb.y + bb.height &&
            rb.y + rb.height > bb.y &&
            rb.x < bb.x + bb.width &&
            rb.x + rb.width > bb.x;
          expect(overlap, `button ${i} overlaps the emergency bar`).toBe(false);
        }
        // The bar is still pinned to the top of the viewport.
        const bb = await bar.boundingBox();
        expect(bb?.y).toBeGreaterThanOrEqual(0);
        expect(bb?.y).toBeLessThan(2);
        await expect(call).toBeInViewport();
      };

      await check();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollHeight <= innerHeight,
        ),
      ).toBe(true);
      // Decision answers and Next are at least 72 px tall.
      for (const btn of await page
        .locator('.player-actions .big-button-primary')
        .all()) {
        expect((await btn.boundingBox())?.height).toBeGreaterThanOrEqual(72);
      }
      await page.getByRole('button', { name: /^No, silent/ }).click();
      await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
      expect(
        (await page.getByRole('button', { name: 'Next' }).boundingBox())
          ?.height,
      ).toBeGreaterThanOrEqual(72);
      await check();
    });
  }
}

test('bundled voice clips play from the precache offline and the screen works without audio', async ({
  page,
  context,
}) => {
  await seed(page);
  await page.addInitScript(() =>
    sessionStorage.setItem('choke-aid:disclaimer-seen', '1'),
  );
  await page.goto('/choke-aid/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('link', { name: /Protocol/ }).click();
  await startRun(page);

  const manifest = JSON.parse(
    readFileSync('src/data/audio-manifest.json', 'utf8'),
  );
  const key = manifest.nodes.US.infant.assess as string;
  const status = await page.evaluate(async (k) => {
    const r = await fetch(`/choke-aid/audio/${k}.mp3`);
    return { status: r.status, size: (await r.blob()).size };
  }, key);
  expect(status.status).toBe(200);
  expect(status.size).toBeGreaterThan(1000);

  // Tapping an answer starts the voice and the flow keeps working offline.
  await page.getByRole('button', { name: /^No, silent/ }).click();
  await expect(page.getByText(/put it on speaker/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Call 911/ })).toBeVisible();
});
