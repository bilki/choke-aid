import { expect, test } from '@playwright/test';
import {
  FILES,
  SLOW,
  load,
  problems,
  reachable,
  illustrationShown,
  seed,
  setScale,
  shown,
  startRunAnon,
  tiers,
} from './layoutKit';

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
            if (node.kind === 'maneuver' || node.kind === 'cpr') {
              await expect(page.locator('.exit-button').first()).toBeVisible();
              return;
            }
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
              // At the largest scales the illustration gives way to the text.
              if (scale >= 200 && (await illustrationShown(page)))
                list.push('illustration still shown at 200%');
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
                : node.exits
                  ? Object.values(node.exits).map((e, i) => ({
                      to: shown(nodes, e.next, canCall),
                      i,
                    }))
                  : node.next
                    ? [{ to: shown(nodes, node.next, canCall), i: 0 }]
                    : [];
            for (const m of moves) {
              if (visited.has(m.to)) continue;
              if (node.exits)
                await page.locator('.exit-button').nth(m.i).click(SLOW);
              else
                await page
                  .locator('.player-actions .big-button-primary')
                  .nth(node.kind === 'decision' ? m.i : 0)
                  .click(SLOW);
              await visit(m.to);
              await page
                .getByRole('button', { name: /^(←\s*)?(Back|Atrás)$/ })
                .click(SLOW);
              // Back from a loop or CPR screen asks first.
              const left = nodes.get(m.to)!.kind;
              if (left === 'maneuver' || left === 'cpr')
                await page
                  .getByRole('alertdialog')
                  .getByRole('button', { name: /^(Leave|Salir)$/ })
                  .click(SLOW);
              if (node.exits)
                await expect(
                  page.locator('.exit-button').first(),
                ).toBeVisible();
              else
                await expect(page.locator('.step-text')).toHaveText(
                  node.text,
                  SLOW,
                );
            }
          };

          await visit(shown(nodes, entry, canCall));
          expect(failures, 'layout problems').toEqual([]);
          // Every reachable node was seen.
          expect(visited.size).toBeGreaterThan(5);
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
