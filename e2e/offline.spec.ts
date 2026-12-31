import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('app shell and protocol screen work offline after the first load', async ({
  page,
  context,
}) => {
  // Pre-set onboarding data and the disclaimer flag so the test reaches protocol mode directly.
  await page.addInitScript(() => {
    if (!localStorage.getItem('choke-aid:v1:data')) {
      localStorage.setItem(
        'choke-aid:v1:data',
        JSON.stringify({
          version: 1,
          country: 'US',
          profiles: [],
          lastUsedProfileId: null,
        }),
      );
    }
    sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
  });

  await page.goto('/choke-aid/');
  await expect(page.getByRole('heading', { name: 'Choke Aid' })).toBeVisible();

  // Wait until the service worker is active and controls the page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Reload once online so the page is controlled by the service worker.
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Choke Aid' })).toBeVisible();

  await page.getByRole('link', { name: /Protocol/ }).click();
  const call = page.getByRole('link', { name: /Call 911/ });
  await expect(call).toBeVisible();
  await expect(call).toHaveAttribute('href', 'tel:911');
});

test('service worker registration does not reload or interrupt the protocol screen', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('choke-aid:v1:data')) {
      localStorage.setItem(
        'choke-aid:v1:data',
        JSON.stringify({
          version: 1,
          country: 'US',
          profiles: [],
          lastUsedProfileId: null,
        }),
      );
    }
    sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
  });
  await page.goto('/choke-aid/');
  await page.getByRole('link', { name: /Protocol/ }).click();
  await page.evaluate(async () => {
    (window as unknown as { __marker: string }).__marker = 'same-page';
    await navigator.serviceWorker.ready;
  });
  await page.waitForTimeout(1000);
  expect(
    await page.evaluate(
      () => (window as unknown as { __marker?: string }).__marker,
    ),
  ).toBe('same-page');
  await expect(page.getByRole('link', { name: /Call 911/ })).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('built service worker only skips waiting on the SKIP_WAITING message', () => {
  const sw = readFileSync('dist/sw.js', 'utf8');
  const calls = sw.match(/skipWaiting\(\)/g) ?? [];
  expect(calls).toHaveLength(1);
  expect(sw).toMatch(/"SKIP_WAITING"===[\w.]+\.type&&self\.skipWaiting\(\)/);
  expect(sw).not.toMatch(/clientsClaim|self\.skipWaiting\(\),/);
});
