import { expect, test, type Page } from '@playwright/test';

const KEY = 'choke-aid:v1:data';

const existing = {
  version: 1,
  country: 'US',
  profiles: [
    {
      id: 'x',
      name: 'Keep',
      birthYear: 2020,
      birthMonth: 2,
      createdAt: '2024-01-01T00:00:00.000Z',
    },
  ],
  lastUsedProfileId: 'x',
};
const incoming = {
  ...existing,
  country: 'ES',
  profiles: [],
  lastUsedProfileId: null,
};

async function openSettingsAndPick(page: Page, backup: object | string) {
  await page.addInitScript(
    ([key, data]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, data);
      sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
    },
    [KEY, JSON.stringify(existing)] as const,
  );
  await page.goto('/choke-aid/#/settings');
  await page.getByTestId('import-input').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      typeof backup === 'string' ? backup : JSON.stringify(backup),
    ),
  });
}

const stored = (page: Page) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY);

test('import asks first with Cancel focused, and cancel keeps data', async ({
  page,
}) => {
  await openSettingsAndPick(page, incoming);
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText('Profiles: 1. Country: United States');
  await expect(dialog).toContainText('Profiles: 0. Country: Spain');
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
  expect(await stored(page)).toEqual(existing);
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  expect(await stored(page)).toEqual(existing);
});

test('import replaces data only after explicit confirm', async ({ page }) => {
  await openSettingsAndPick(page, incoming);
  await page.getByRole('button', { name: 'Replace my data' }).click();
  await expect.poll(() => stored(page)).toEqual(incoming);
});

test('an invalid file shows an error and no confirmation', async ({ page }) => {
  await openSettingsAndPick(page, 'not json');
  await expect(page.getByRole('alert')).toContainText('not valid JSON');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(await stored(page)).toEqual(existing);
});
