import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  expectNode,
  infantGraph,
  isLoop,
  pathTo,
  seedInfant,
  startRun,
  takeMove,
  type Country,
} from './helpers';

const manifest = JSON.parse(
  readFileSync('src/data/audio-manifest.json', 'utf8'),
) as { nodes: Record<string, Record<string, Record<string, string>>> };

const COUNTRIES: Country[] = ['US', 'UK', 'ES'];
const VIEWPORTS = [
  { name: 'portrait', width: 390, height: 844 },
  { name: 'landscape', width: 844, height: 390 },
];

/** Every clip the three countries use, as pathnames under the base path. */
function allClipPaths(): string[] {
  const keys = new Set<string>();
  for (const groups of Object.values(manifest.nodes))
    for (const nodes of Object.values(groups))
      for (const key of Object.values(nodes)) keys.add(key);
  return [...keys].map((k) => `/choke-aid/audio/${k}.mp3`);
}

/** Records real playback of blob clips: 'playing' events and the clock. */
async function trackPlayback(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __playing: number;
      __maxTime: number;
    };
    w.__playing = 0;
    w.__maxTime = 0;
    const proto = HTMLMediaElement.prototype;
    const play = proto.play;
    proto.play = function (this: HTMLMediaElement) {
      if (!(this as HTMLMediaElement & { __t?: boolean }).__t) {
        (this as HTMLMediaElement & { __t?: boolean }).__t = true;
        this.addEventListener('playing', () => {
          if (this.src.startsWith('blob:')) w.__playing++;
        });
        this.addEventListener('timeupdate', () => {
          if (this.src.startsWith('blob:'))
            w.__maxTime = Math.max(w.__maxTime, this.currentTime);
        });
      }
      return play.call(this);
    };
  });
}

const playingCount = (page: Page) =>
  page.evaluate(() => (window as unknown as { __playing: number }).__playing);

async function expectNoOverlap(page: Page) {
  const bar = await page.locator('.emergency-bar').boundingBox();
  if (!bar) throw new Error('no emergency bar');
  const buttons = page.locator(
    '.player-actions button, .player-secondary button',
  );
  for (let i = 0; i < (await buttons.count()); i++) {
    const b = buttons.nth(i);
    // Centre the button, as a user scrolling a long step would.
    await b.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const r = await b.boundingBox();
    const bb = await page.locator('.emergency-bar').boundingBox();
    if (!r || !bb) throw new Error('no box');
    const overlap =
      r.y < bb.y + bb.height &&
      r.y + r.height > bb.y &&
      r.x < bb.x + bb.width &&
      r.x + r.width > bb.x;
    expect(overlap, `button ${i} overlaps the emergency bar`).toBe(false);
    // Nothing else (sticky bar, toast) covers the button's centre.
    const covered = await b.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const top = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      return !top || !el.contains(top);
    });
    expect(covered, `button ${i} is covered`).toBe(false);
  }
}

for (const vp of VIEWPORTS) {
  for (const country of COUNTRIES) {
    test(`offline infant flow with cached voice: ${country}, ${vp.name}`, async ({
      page,
      context,
    }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await seedInfant(page, country);
      await trackPlayback(page);

      const clipResponses: { url: string; fromSW: boolean; status: number }[] =
        [];
      const failed: string[] = [];
      page.on('response', (r) => {
        if (r.url().includes('/audio/'))
          clipResponses.push({
            url: r.url(),
            fromSW: r.fromServiceWorker(),
            status: r.status(),
          });
      });
      page.on('requestfailed', (r) => failed.push(r.url()));
      const consoleErrors: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
      });
      page.on('pageerror', (e) => consoleErrors.push(String(e)));

      // Online first: install the service worker and wait for the full precache.
      await page.goto('/choke-aid/');
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await page.reload();
      await expect
        .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
        .toBe(true);
      const expected = allClipPaths();
      await expect
        .poll(
          async () => {
            const cached = await page.evaluate(async () => {
              const out: string[] = [];
              for (const name of await caches.keys()) {
                const cache = await caches.open(name);
                for (const req of await cache.keys())
                  out.push(new URL(req.url).pathname);
              }
              return out;
            });
            const set = new Set(cached);
            return expected.filter((p) => !set.has(p));
          },
          { timeout: 30_000, message: 'every clip is in the precache' },
        )
        .toEqual([]);

      // Offline: the clips must now come from the service worker.
      await context.setOffline(true);
      await page.goto('/choke-aid/#/protocol');
      await page.reload();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      // The start screen preloads the first clip of each age group. The reload
      // above aborts the ones the previous document still had in flight
      // (net::ERR_ABORTED, more likely when the service worker is slow to
      // wake on a busy runner). Those are not offline failures: judge only
      // what the reloaded page requests.
      await expect(page.locator('.start-screen')).toBeVisible();
      clipResponses.length = 0;
      failed.length = 0;
      await startRun(page);
      await expect(page.locator('.step-text')).toBeVisible();

      const { entry, nodes } = infantGraph(country);
      const toCpr = pathTo(nodes, entry, (n) => n.kind === 'cpr');
      const cprId = toCpr[toCpr.length - 1].to;
      const toEnd = pathTo(nodes, cprId, (n) => n.kind === 'terminal');
      const moves = [...toCpr, ...toEnd];

      let heard = 0;
      expect(moves.some((m) => isLoop(nodes.get(m.id)!))).toBe(true);
      for (const move of moves) {
        const node = nodes.get(move.id)!;
        await expectNode(page, node);
        // The Start tap unlocked audio: every step, the first included, plays
        // by itself.
        await expect
          .poll(() => playingCount(page), { message: `voice of ${node.id}` })
          .toBeGreaterThan(heard);
        heard = await playingCount(page);
        // The toast must never show in Protocol mode.
        await expect(page.getByRole('status')).toHaveCount(0);
        await expectNoOverlap(page);
        if (node.kind === 'cpr')
          await expect(page.locator('.loop-count')).toBeVisible();
        // One viewport per step: the document never scrolls.
        expect(
          await page.evaluate(
            () => document.documentElement.scrollHeight <= innerHeight,
          ),
        ).toBe(true);
        if (node.kind === 'maneuver') {
          // The loop runs by itself: the setup clip ends, the counter starts
          // and a second cached clip (the action) is spoken.
          await expect(page.locator('.loop-count')).toHaveText(/^0\D+5$/);
          await expect
            .poll(() => playingCount(page), {
              message: 'second clip of the loop',
              timeout: 20_000,
            })
            .toBeGreaterThan(heard);
          await expect(page.locator('.loop-count')).toHaveText(/^[1-5]\D+5$/, {
            timeout: 20_000,
          });
          heard = await playingCount(page);
        }
        if (node.kind === 'cpr') {
          // CPR counts compressions by itself (the tick runs on the real
          // clock) once the opening instruction has been spoken.
          await expect(page.locator('.loop-count')).toHaveText(
            /^[1-9]\d*\D+30$/,
            { timeout: 45_000 },
          );
        }
        await takeMove(page, node, move);
      }
      // Terminal step: voice plays and Start over is offered.
      const end = nodes.get(moves[moves.length - 1].to)!;
      await expect(page.locator('.step-text')).toHaveText(end.text);
      await expect.poll(() => playingCount(page)).toBeGreaterThan(heard);
      await expect(
        page.getByRole('link', { name: /911|999|112/ }),
      ).toBeVisible();

      // Time really advanced on a cached clip.
      await expect
        .poll(() =>
          page.evaluate(
            () => (window as unknown as { __maxTime: number }).__maxTime,
          ),
        )
        .toBeGreaterThan(0);

      expect(clipResponses.length).toBeGreaterThan(0);
      for (const r of clipResponses) {
        expect(r.status, r.url).toBe(200);
        expect(r.fromSW, `served by the service worker: ${r.url}`).toBe(true);
      }
      expect(failed).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }
}
