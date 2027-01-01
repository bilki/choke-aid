// Takes UI screenshots (390x844, light and dark) of the main screens.
// Usage: node scripts/screenshots.mjs <outDir> [baseUrl] [--illustrations]
// --illustrations takes only the Protocol and Guide shots that show the static
// illustrated frames (docs/design/illustrations.md).
// Run `npm run build` and `npx playwright install chromium` first. Without a
// baseUrl it serves dist/ itself with the Vite preview server.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const args = process.argv.slice(2);
const only = args.includes('--illustrations');
const pos = args.filter((a) => !a.startsWith('--'));
const out = pos[0] ?? 'docs/design/screenshots';
let server = null;
if (!pos[1]) server = await preview({ preview: { port: 4179 } });
const base = pos[1] ?? 'http://localhost:4179/choke-aid/';
await mkdir(out, { recursive: true });

const d = new Date();
d.setMonth(d.getMonth() - 3);
const data = JSON.stringify({
  version: 1,
  country: 'US',
  profiles: [
    {
      id: 'p1',
      name: 'Baby',
      birthYear: d.getFullYear(),
      birthMonth: d.getMonth() + 1,
      createdAt: new Date().toISOString(),
    },
  ],
  lastUsedProfileId: 'p1',
});

const browser = await chromium.launch();

async function shoot(page, scheme, name) {
  // Wait for the frames on screen (decoding is async and lazy ones load late).
  await page
    .waitForFunction(() =>
      [...globalThis.document.images]
        .filter((i) => {
          const r = i.getBoundingClientRect();
          return r.bottom > 0 && r.top < globalThis.innerHeight;
        })
        .every((i) => i.complete && i.naturalWidth > 0),
    )
    .catch(() => {});
  await page.waitForTimeout(150);
  await page.screenshot({
    path: path.join(out, `${name}-${scheme}.png`),
    animations: 'disabled',
  });
}

for (const scheme of ['light', 'dark']) {
  const ctxs = [];
  const open = async (seeded, accepted) => {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      colorScheme: scheme,
      reducedMotion: 'reduce',
    });
    ctxs.push(ctx);
    const page = await ctx.newPage();
    await page.addInitScript(
      ([seed, ok, json]) => {
        if (seed && !localStorage.getItem('choke-aid:v1:data'))
          localStorage.setItem('choke-aid:v1:data', json);
        if (ok) sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
      },
      [seeded, accepted, data],
    );
    return page;
  };

  let page;
  if (!only) {
    // Disclaimer on a fresh start.
    page = await open(true, false);
    await page.goto(base);
    await page.waitForSelector('.modal');
    await shoot(page, scheme, 'disclaimer');
    await page.close();

    // Onboarding, country then child.
    page = await open(false, true);
    await page.goto(base);
    await page.getByRole('heading', { level: 2 }).first().waitFor();
    await shoot(page, scheme, 'onboarding-country');
    await page.locator('button').first().click();
    await page.locator('form').waitFor();
    await shoot(page, scheme, 'onboarding-child');
    await page.close();

    // Home and Settings.
    page = await open(true, true);
    await page.goto(base);
    await page.getByRole('heading', { level: 2 }).first().waitFor();
    await shoot(page, scheme, 'home');
    await page.goto(`${base}#/settings`);
    await page.getByRole('heading', { level: 2 }).first().waitFor();
    await shoot(page, scheme, 'settings');
    await page.close();
  }

  // Protocol: start, a step, the maneuver loop, CPR.
  page = await open(true, true);
  await page.goto(`${base}#/protocol`);
  await page.waitForSelector('.start-screen');
  await shoot(page, scheme, 'protocol-start');
  await page.locator('.start-who button').first().click();
  await page.waitForSelector('.player');
  await shoot(page, scheme, 'protocol-step');
  for (let i = 0; i < 25 && !(await page.locator('.exit-button').count()); i++)
    await page.locator('.player-actions button').first().click();
  await shoot(page, scheme, 'protocol-maneuver');
  await page.locator('.exit-other').click();
  for (let i = 0; i < 25 && !(await page.locator('.exit-button').count()); i++)
    await page.locator('.player-actions button').first().click();
  await shoot(page, scheme, 'protocol-cpr');
  await page.close();

  // Guide: the top and each section (viewport shots, infant band).
  page = await open(true, true);
  await page.goto(`${base}#/guide?band=infant`);
  await page.waitForSelector('.guide-hero');
  await shoot(page, scheme, 'guide-top');
  for (const section of only
    ? ['act', 'rhythm']
    : ['recognise', 'act', 'rhythm', 'dont']) {
    await page.goto(`${base}#/guide?band=infant&section=${section}`);
    await page.waitForSelector(`#guide-${section}`);
    await page.waitForTimeout(400);
    await shoot(page, scheme, `guide-${section}`);
  }
  await page.close();
  for (const c of ctxs) await c.close();
}
await browser.close();
await server?.close();
