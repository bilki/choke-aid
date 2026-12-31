import { expect, test, type Page } from '@playwright/test';
import { expectNode, graphOf, isLoop, pathTo, takeMove } from './helpers';
import {
  FILES,
  SLOW,
  isPortrait,
  problems,
  reachable,
  seed,
  setScale,
  startRunAnon,
  tiers,
} from './layoutKit';

/**
 * The hands free screens (choking loop and automatic CPR) of every protocol
 * file. They run on timers, so most tests install a fake clock (`page.clock`)
 * and mute the voice, which makes the run exact and fast. The voice itself is
 * covered by the call mute test and by offline-flow.spec.ts.
 */

type Graph = ReturnType<typeof graphOf>;
type Moves = ReturnType<typeof pathTo>;

const MUTE = /Mute voice|Silenciar/;

async function openRun(
  page: Page,
  f: (typeof FILES)[number],
  { canCall = true, fake = true } = {},
) {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, f.country);
  if (fake) await page.clock.install();
  await page.goto('/choke-aid/#/protocol');
  await page.reload();
  await startRunAnon(page, f.group, canCall);
}

/** Taps through `moves` (each one leaves a node and arrives at the next). */
async function walk(page: Page, g: Graph, moves: Moves) {
  for (const move of moves) {
    const node = g.nodes.get(move.id)!;
    await expectNode(page, node);
    await takeMove(page, node, move);
    await page.clock.runFor(50);
  }
}

const firstLoop = (g: Graph) =>
  [...g.nodes.values()].find((n) => n.kind === 'maneuver')!;

/** Moves from the start to the first maneuver, with the voice muted. */
async function toLoop(page: Page, g: Graph, f: (typeof FILES)[number]) {
  await openRun(page, f);
  const target = firstLoop(g);
  await walk(
    page,
    g,
    pathTo(g.nodes, g.entry, (n) => n.id === target.id),
  );
  await expect(page.locator('.exit-button')).toHaveCount(2);
  await page.getByRole('button', { name: MUTE }).click();
  return target;
}

const text = (page: Page, sel: string) =>
  page.locator(sel).first().innerText({ timeout: 2000 });

/** Notes every distinct (text, counter) pair seen while time passes. */
async function observe(page: Page, ms: number, step = 500) {
  const seen = { texts: new Set<string>(), counts: new Set<string>() };
  let last = '';
  for (let t = 0; t <= ms; t += step) {
    seen.texts.add(await text(page, '.step-text'));
    last = await text(page, '.loop-count');
    seen.counts.add(last);
    await page.clock.runFor(step);
  }
  return { ...seen, last };
}

const minutes = (s: string) => {
  const m = /(\d+):(\d\d)/.exec(s);
  return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
};

for (const f of FILES) {
  const g = graphOf(f.path);
  const name = `${f.country} ${f.group}`;

  test.describe(`loop ${name}`, () => {
    test.describe.configure({ mode: 'parallel' });

    test('the choking loop progresses with no taps and never leaves', async ({
      page,
    }) => {
      await toLoop(page, g, f);
      const first = await text(page, '.step-text');
      const { texts, counts } = await observe(page, 100_000);
      // The action changes (setup, back blows, thrusts) and the counter moves.
      expect(texts.size, 'distinct instructions').toBeGreaterThanOrEqual(3);
      expect(texts.has(first)).toBe(true);
      expect(
        [...counts].filter((c) => /^[1-5]\D+5$/.test(c)).length,
        'counter values',
      ).toBe(5);
      // It went round at least once and is still on the loop screen.
      expect(await text(page, '.loop-meta')).toMatch(/\b[2-9]\b/);
      expect(minutes(await text(page, '.loop-meta'))).toBeGreaterThanOrEqual(
        90,
      );
      await expect(page.locator('.exit-button')).toHaveCount(2);
      await expect(page.locator('.player-actions button')).toHaveCount(2);
    });

    test('the exit buttons are half of the action area and at least 72 px', async ({
      page,
    }) => {
      for (const vp of [
        { width: 390, height: 844 },
        { width: 360, height: 640 },
        { width: 844, height: 390 },
      ]) {
        await toLoop(page, g, f);
        await page.setViewportSize(vp);
        const loopId = firstLoop(g).id;
        await expectHalves(page);
        // The same on the CPR screen.
        await walk(
          page,
          g,
          pathTo(g.nodes, loopId, (n) => n.kind === 'cpr'),
        );
        await expect(page.locator('.loop-count')).toBeVisible();
        await expectHalves(page);
        await page.goto('about:blank');
      }
    });

    test('"Not responding" leads to CPR, which alternates compressions and breaths by itself', async ({
      page,
    }) => {
      const loop = await toLoop(page, g, f);
      const cpr = [...g.nodes.values()].find((n) => n.kind === 'cpr')!;
      const toCpr = pathTo(g.nodes, loop.id, (n) => n.id === cpr.id);
      expect(toCpr[0].exit, 'unresponsive exit').toBe(1);
      await walk(page, g, toCpr);
      await expectNode(page, cpr);
      await expect(page.locator('.step-text')).toHaveText(cpr.text);
      await expect(page.locator('.loop-count')).toHaveText(/^0\D+30$/);

      // No taps from here on: compressions, breaths, compressions again.
      const { texts, counts, last } = await observe(page, 45_000, 250);
      expect(texts.has(cpr.text)).toBe(true);
      expect(texts.has(cpr.breathPhase!.text), 'breath phase shown').toBe(true);
      expect(counts.has('30 of 30') || counts.has('30 de 30')).toBe(true);
      expect(
        [...counts].some((c) => /\d/.test(c) && !/\bof\b|\bde\b/.test(c)),
        'breaths counter',
      ).toBe(true);
      expect(last).toBeTruthy();
      await expect(page.locator('.loop-meta')).toContainText(/\b[2-9]\b/);
      await expect(page.locator('.exit-button')).toHaveCount(2);
    });

    test('"It came out" and the CPR exits reach their terminals', async ({
      page,
    }) => {
      const loop = await toLoop(page, g, f);
      const recovered = g.nodes.get(loop.exits!.recovered.next)!;
      await page.locator('.exit-button').nth(0).click();
      await expect(page.locator('.step-text')).toHaveText(recovered.text);
      expect(recovered.kind).toBe('terminal');

      // Both exits of CPR.
      const cpr = [...g.nodes.values()].find((n) => n.kind === 'cpr')!;
      for (const [index, key] of ['recovered', 'helpArrives'].entries()) {
        await openRun(page, f);
        await page.getByRole('button', { name: MUTE }).click();
        await walk(
          page,
          g,
          pathTo(g.nodes, g.entry, (n) => n.id === cpr.id),
        );
        await expect(page.locator('.loop-count')).toBeVisible();
        const end = g.nodes.get(cpr.exits![key].next)!;
        await page.locator('.exit-button').nth(index).click();
        await expect(page.locator('.step-text')).toHaveText(end.text);
        expect(end.kind).toBe('terminal');
      }
    });
  });
}

/** Rectangles of the action area and the two exit buttons. */
async function geometry(page: Page) {
  return page.evaluate(() => {
    const rect = (el: Element | null) => {
      const r = el?.getBoundingClientRect();
      return r && { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    const area = rect(document.querySelector('.player-actions'));
    const buttons = [...document.querySelectorAll('.exit-button')].map(rect);
    return { area, buttons };
  });
}

/** Two buttons filling the action area: side by side or stacked, equal. */
async function expectHalves(page: Page) {
  await expect(page.locator('.exit-button')).toHaveCount(2);
  const { area, buttons } = await geometry(page);
  const [a, b] = buttons as { x: number; y: number; w: number; h: number }[];
  expect(area).toBeTruthy();
  const A = area!;
  expect(a.h, 'height of the first exit').toBeGreaterThanOrEqual(72 - 0.5);
  expect(b.h, 'height of the second exit').toBeGreaterThanOrEqual(72 - 0.5);
  const sideBySide = Math.abs(a.y - b.y) < 1;
  if (sideBySide) {
    const gap = b.x - (a.x + a.w);
    expect(Math.abs(a.w - b.w)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.w - (A.w - gap) / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.h - A.h)).toBeLessThanOrEqual(1);
  } else {
    const gap = b.y - (a.y + a.h);
    expect(Math.abs(a.h - b.h)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.h - (A.h - gap) / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.w - A.w)).toBeLessThanOrEqual(1);
  }
}

// The Back question in both languages, with the real keyboard and the clock.
for (const country of ['US', 'ES'] as const) {
  const f = FILES.find((x) => x.country === country && x.group === 'infant')!;
  const g = graphOf(f.path);
  for (const kind of ['maneuver', 'cpr'] as const) {
    test(`Back asks first on the ${kind} screen and Stay keeps it running: ${country}`, async ({
      page,
    }) => {
      await openRun(page, f);
      const target = [...g.nodes.values()].find((n) => n.kind === kind)!;
      await walk(
        page,
        g,
        pathTo(g.nodes, g.entry, (n) => n.id === target.id),
      );
      await expect(page.locator('.exit-button')).toHaveCount(2);
      await page.getByRole('button', { name: MUTE }).click();
      await page.clock.runFor(1500);
      const back = page.locator('.player-secondary .big-button-secondary');
      const before = await text(page, '.loop-meta');
      await back.click();
      const ask = page.getByRole('alertdialog');
      await expect(ask).toBeVisible();
      await expect(ask).toContainText(
        country === 'US' ? 'Leave this step?' : '¿Salir de este paso?',
      );
      await expect(ask.getByRole('button').first()).toBeFocused();
      await expect(ask.getByRole('button')).toHaveText(
        country === 'US' ? ['Stay', 'Leave'] : ['Quedarme', 'Salir'],
      );
      // The loop runs underneath.
      await page.clock.runFor(5000);
      expect(await text(page, '.loop-meta')).not.toBe(before);
      await expect(page.locator('.exit-button')).toHaveCount(2);
      // Stay closes the question, Back gets the focus.
      await ask.getByRole('button').first().click();
      await expect(ask).toHaveCount(0);
      await expect(back).toBeFocused();
      await expect(page.locator('.exit-button')).toHaveCount(2);
      // Leave goes back.
      await back.click();
      await ask.getByRole('button').nth(1).click();
      await expect(page.locator('.exit-button')).toHaveCount(0);
    });
  }
}

// Voice and ticks, with real audio and the real clock.
for (const country of ['US', 'UK', 'ES'] as const) {
  const f = FILES.find((x) => x.country === country && x.group === 'infant')!;
  const g = graphOf(f.path);
  test(`tapping the call link mutes the voice and the ticks continue: ${country}`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      const w = window as unknown as {
        __plays: number;
        __ticks: number;
      };
      w.__plays = 0;
      w.__ticks = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
        w.__plays++;
        return play.call(this);
      };
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (
        this: OscillatorNode,
        ...a: [number?]
      ) {
        w.__ticks++;
        return start.apply(this, a);
      };
      // Keep the page: the real dialer is not part of this test. The app's own
      // click handler still runs (it is no preventDefault by the app).
      document.addEventListener(
        'click',
        (e) => {
          if ((e.target as Element).closest('a[href^="tel:"]'))
            e.preventDefault();
        },
        true,
      );
    });
    await openRun(page, f, { fake: false });
    const loop = firstLoop(g);
    const moves = pathTo(g.nodes, g.entry, (n) => n.id === loop.id);
    await walk(page, g, moves);
    await expect(page.locator('.exit-button')).toHaveCount(2);
    const counters = () =>
      page.evaluate(() => {
        const w = window as unknown as { __plays: number; __ticks: number };
        return { plays: w.__plays, ticks: w.__ticks };
      });

    // The voice is on: the toggle is not pressed and a clip plays.
    const toggle = page.getByRole('button', { name: MUTE });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => (await counters()).plays).toBeGreaterThan(0);

    await page.getByRole('link', { name: /911|999|112/ }).click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const at = await counters();
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll('audio')].every((a) => a.paused),
      ),
      'no clip is playing',
    ).toBe(true);

    // The loop goes on with ticks, and no clip starts again.
    await expect
      .poll(async () => (await counters()).ticks, { timeout: 30_000 })
      .toBeGreaterThanOrEqual(at.ticks + 3);
    expect((await counters()).plays).toBe(at.plays);
    await expect(page.locator('.exit-button')).toHaveCount(2);
  });
}

// Floating mute, exits and the screens at every viewport and font scale.
// The same matrix as layout.spec.ts, on the maneuver and cpr nodes, over the
// time the screens need to show every instruction and the breath phase.

/** Checks of the hands free screens: toggle and exit buttons. */
async function handsFree(page: Page, portrait: boolean): Promise<string[]> {
  return page.evaluate((portrait) => {
    const out: string[] = [];
    const t = document.querySelector('.mute-toggle');
    if (!t) return ['no mute toggle'];
    const tr = t.getBoundingClientRect();
    if (tr.width < 43.5 || tr.height < 43.5)
      out.push(`toggle only ${tr.width}x${tr.height}`);
    const inter = (a: DOMRect, b: DOMRect) =>
      a.left < b.right - 0.5 &&
      a.right > b.left + 0.5 &&
      a.top < b.bottom - 0.5 &&
      a.bottom > b.top + 0.5;
    for (const el of document.querySelectorAll(
      '.protocol button, .protocol a',
    )) {
      if (el === t) continue;
      const r = el.getBoundingClientRect();
      if (r.width && inter(tr, r))
        out.push(
          `toggle overlaps "${(el.textContent || '').trim().slice(0, 20)}"`,
        );
    }
    const top = document.elementFromPoint(
      tr.left + tr.width / 2,
      tr.top + tr.height / 2,
    );
    if (!(top && (t === top || t.contains(top)))) out.push('toggle covered');
    for (const el of document.querySelectorAll(
      '.step-text, .step-note, .loop-count, .loop-meta',
    )) {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of range.getClientRects())
        if (r.width && inter(tr, r))
          out.push(
            `toggle covers text "${(el.textContent || '').slice(0, 20)}"`,
          );
    }
    const ex = [...document.querySelectorAll('.exit-button')].map((e) =>
      e.getBoundingClientRect(),
    );
    if (ex.length === 2) {
      const [a, b] = ex;
      if (a.height < 71.5 || b.height < 71.5)
        out.push(`exit heights ${a.height} ${b.height}`);
      if (Math.abs(a.height - b.height) > 1)
        out.push(`exit heights differ ${a.height} ${b.height}`);
      if (portrait && Math.abs(a.width - b.width) > 1)
        out.push(`exit widths ${a.width} ${b.width}`);
      if (!portrait && Math.abs(a.width - b.width) > 1)
        out.push(
          `exit sizes differ ${a.width}x${a.height} ${b.width}x${b.height}`,
        );
    } else out.push(`exit buttons: ${ex.length}`);
    return out;
  }, portrait);
}

for (const f of FILES) {
  const g = graphOf(f.path);
  const targets = [...g.nodes.values()].filter(isLoop);
  test.describe(`loop layout ${f.country} ${f.group}`, () => {
    test.describe.configure({ mode: 'parallel' });
    for (const { vp, scale, strict } of tiers()) {
      test(`${vp.w}x${vp.h} at ${scale}% (${strict ? 'strict' : 'degraded'})`, async ({
        page,
      }) => {
        test.setTimeout(300_000);
        await page.setViewportSize({ width: vp.w, height: vp.h });
        await seed(page, f.country);
        for (const canCall of [true, false]) {
          for (const target of targets) {
            await page.clock.install();
            await page.goto('/choke-aid/#/protocol');
            await page.reload();
            await setScale(page, scale);
            await startRunAnon(page, f.group, canCall);
            await walk(
              page,
              g,
              pathTo(g.nodes, g.entry, (n) => n.id === target.id, canCall),
            );
            await expect(page.locator('.exit-button').first()).toBeVisible(
              SLOW,
            );
            await page.getByRole('button', { name: MUTE }).click();

            const failures: string[] = [];
            const seen = new Set<string>();
            // Back asks first on these screens. The question takes the place
            // of the Back row: nothing is covered or pushed out of view.
            await page
              .locator('.player-secondary .big-button-secondary')
              .click();
            const ask = page.getByRole('alertdialog');
            await expect(ask).toBeVisible();
            await expect(ask.getByRole('button').first()).toBeFocused();
            const askLabel = `${f.country}/${f.group} ${target.id} canCall=${canCall} ${vp.w}x${vp.h}@${scale}% back question`;
            const askList = await problems(page, {
              strict,
              label: askLabel,
              minPrimary: 72,
            });
            if (strict)
              askList.push(...(await handsFree(page, isPortrait(vp))));
            else askList.push(...(await reachable(page)));
            for (const p of askList) failures.push(`${askLabel}: ${p}`);
            await page.clock.runFor(2000);
            await expect(ask).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(ask).toHaveCount(0);
            await expect(page.locator('.exit-button')).toHaveCount(2);
            // CPR: compressions, the breath phase and, for a lone rescuer,
            // the cue after a minute.
            const total =
              target.kind === 'cpr' ? (canCall ? 70_000 : 140_000) : 90_000;
            for (let t = 0; t <= total; t += 500) {
              const key = await page.evaluate(
                () =>
                  (document.querySelector('.step-text')?.textContent ?? '') +
                  '|' +
                  (document.querySelector('.step-note')?.textContent ?? ''),
              );
              if (!seen.has(key)) {
                seen.add(key);
                const label = `${f.country}/${f.group} ${target.id} canCall=${canCall} ${vp.w}x${vp.h}@${scale}% t=${t / 1000}s "${key.slice(0, 30)}"`;
                const list = await problems(page, {
                  strict,
                  label,
                  minPrimary: 72,
                });
                if (strict)
                  list.push(...(await handsFree(page, isPortrait(vp))));
                else list.push(...(await reachable(page)));
                for (const p of list) failures.push(`${label}: ${p}`);
              }
              await page.clock.runFor(500);
            }
            expect(
              failures.slice(0, 12),
              `${target.id}: ${seen.size} states`,
            ).toEqual([]);
          }
        }
      });
    }
  });
}
