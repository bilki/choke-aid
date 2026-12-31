import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  infantGraph,
  pathTo,
  seedInfant,
  startRun,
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
  const path = pathTo(nodes, entry, (n) => n.kind === kind);
  // Each move names the node it leaves and the option taken there.
  for (const move of path) {
    const node = nodes.get(move.id)!;
    await expect(page.locator('.step-text')).toHaveText(node.text);
    if (node.kind === 'decision') {
      await page.locator('.player-actions button').nth(move.option!).click();
    } else {
      await page.getByRole('button', { name: /^(Next|Siguiente)$/ }).click();
    }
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
            await advanceTo(page, country, 'cpr');
            await expect(page.locator('.step-cpr')).toBeVisible();
            await audit(page, 'protocol US cpr step');
          }
        });
      }
    });
  }
}
