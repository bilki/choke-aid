import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  expectNode,
  infantGraph,
  pathTo,
  seedInfant,
  startRun,
  takeMove,
  type Country,
} from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa'];

async function audit(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => `${n.target.join(' ')}: ${n.failureSummary}`),
  }));
  expect(summary, `axe violations on ${label}`).toEqual([]);
}

/** Moves the player forward along the shortest path to a node kind. */
async function advanceTo(page: Page, country: Country, kind: string) {
  const { entry, nodes } = infantGraph(country);
  await advanceToMoves(
    page,
    nodes,
    pathTo(nodes, entry, (n) => n.kind === kind),
  );
}

async function advanceToMoves(
  page: Page,
  nodes: ReturnType<typeof infantGraph>['nodes'],
  path: ReturnType<typeof pathTo>,
) {
  // Each move names the node it leaves and the button taken there.
  for (const move of path) {
    const node = nodes.get(move.id)!;
    await expectNode(page, node);
    await takeMove(page, node, move);
  }
}

const SCHEMES = ['light', 'dark'] as const;
const MOTIONS = ['reduce', 'no-preference'] as const;

for (const scheme of SCHEMES) {
  for (const reducedMotion of MOTIONS) {
    test.describe(`axe: ${scheme}, motion ${reducedMotion}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion });
      });

      test('home and settings', async ({ page }) => {
        await seedInfant(page, 'US');
        await page.addInitScript(() =>
          sessionStorage.setItem('choke-aid:disclaimer-seen', '1'),
        );
        await page.goto('/choke-aid/');
        await expect(
          page.getByRole('heading', { name: 'Choke Aid' }),
        ).toBeVisible();
        await audit(page, 'home');
        await page.goto('/choke-aid/#/settings');
        await expect(
          page.getByRole('heading', { name: /Settings/ }),
        ).toBeVisible();
        await audit(page, 'settings');
        await page.getByRole('button', { name: 'Show the disclaimer' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await audit(page, 'settings about dialog');
        await page.getByRole('button', { name: /I understand/ }).click();
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await audit(page, 'settings about section');
      });

      test('disclaimer dialog on home', async ({ page }) => {
        await seedInfant(page, 'US');
        await page.goto('/choke-aid/');
        await expect(page.getByRole('dialog')).toBeVisible();
        await audit(page, 'disclaimer dialog');
      });

      for (const country of ['US', 'UK', 'ES'] as const) {
        test(`protocol ${country}`, async ({ page }) => {
          await seedInfant(page, country);
          await page.goto('/choke-aid/#/protocol');
          await expect(page.locator('.start-screen')).toBeVisible();
          await audit(page, `protocol ${country} start screen`);
          await startRun(page);
          await expect(page.locator('.step-text')).toBeVisible();
          await audit(page, `protocol ${country} decision`);
          if (country === 'US') {
            await advanceTo(page, country, 'terminal');
            await audit(page, 'protocol US terminal');
          }
        });
      }

      for (const country of ['US', 'UK', 'ES'] as const) {
        test(`protocol ${country} note, loop and cpr screens`, async ({
          page,
        }) => {
          await seedInfant(page, country);
          await page.goto('/choke-aid/#/protocol');
          await startRun(page);
          {
            const { entry, nodes } = infantGraph(country);
            const withNote = pathTo(nodes, entry, (n) => !!n.note);
            await advanceToMoves(page, nodes, withNote);
            await expect(page.locator('.step-note')).toBeVisible();
            await audit(page, `protocol ${country} step with note`);
          }
          for (const kind of ['maneuver', 'cpr']) {
            await page.goto('/choke-aid/#/protocol');
            await page.reload();
            await startRun(page);
            await advanceTo(page, country, kind);
            await expect(page.locator('.exit-button')).toHaveCount(2);
            await expect(page.locator('.mute-toggle')).toBeVisible();
            await audit(page, `protocol ${country} ${kind} screen`);
            await page
              .locator('.player-secondary .big-button-secondary')
              .click();
            await expect(page.getByRole('alertdialog')).toBeVisible();
            await audit(page, `protocol ${country} ${kind} back question`);
          }
        });
      }
    });
  }
}

test('keyboard only: start screen to the first answer', async ({ page }) => {
  await seedInfant(page, 'US');
  await page.goto('/choke-aid/#/protocol');
  await expect(page.locator('.start-screen')).toBeVisible();
  // Tab order: call link, Yes, No, then the start buttons.
  const seen: string[] = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    seen.push(
      await page.evaluate(() => document.activeElement?.textContent ?? ''),
    );
  }
  expect(seen[0]).toMatch(/Call 911/);
  expect(seen[1]).toBe('Yes');
  expect(seen[2]).toBe('No');
  expect(seen[3]).toMatch(/^Start: Baby/);
  await page.keyboard.press('Enter');
  await expect(page.locator('.step-text')).toBeVisible();
  // Focus moves to the step text, so one Tab reaches the first button.
  await expect(page.locator('.step-text')).toBeFocused();
  await page.keyboard.press('Tab');
  const focused = await page.evaluate(() =>
    document.activeElement?.closest('.player-actions') ? true : false,
  );
  expect(focused).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('.step-text')).not.toHaveText(
    'Is the baby coughing hard or crying strongly?',
  );
});
