// "Your keys" in the partner cabinet (src/components/PartnerCabinet/KeysPanel): voucher keys an operator gave the
// partner, against GET /v1/partner/keys of e2e/mock-api.mjs.
import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures';

const MOCK_API = 'http://127.0.0.1:4010';
const UNUSED = ['K7QM-2XPA-HB4N-T9RW', 'MZ3E-8QKD-WC5R-YP2H', 'PQ6T-R3NV-7JXA-E4KM'];

/** An earning partner, with the operator's keys when `keys`. */
async function partnerWithKeys(keys: boolean) {
  const response = await fetch(`${MOCK_API}/__mock/partner`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ state: 'earning', keys }),
  });
  expect(response.ok).toBe(true);
}

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: 'access_token', value: 'test-access', url: baseURL! }]);
});

test('a partner without keys sees no keys block', async ({ page }) => {
  await partnerWithKeys(false);
  await page.goto('/en/partner');
  await expect(page.getByRole('heading', { name: 'Tracked links' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your keys' })).toHaveCount(0);
});

test('the keys show their plan and status, never who redeemed them', async ({ page }) => {
  await partnerWithKeys(true);
  await page.goto('/en/partner');
  const list = page.getByRole('list', { name: 'Your keys' });
  await expect(page.getByText('3 unused keys of 5')).toBeVisible();
  await expect(list.getByRole('listitem')).toHaveCount(5);

  const unused = list.locator('[data-status="active"]');
  await expect(unused).toHaveCount(3);
  await expect(unused.first()).toContainText('Basic · 12 months');
  await expect(unused.first()).toContainText('Unused');
  await expect(unused.nth(2)).toContainText('Premium · 1 month');
  await expect(unused.first().getByRole('button', { name: 'Copy' })).toBeVisible();

  const redeemed = list.locator('[data-status="redeemed"]');
  await expect(redeemed).toContainText('Redeemed Dec 5, 2026');
  await expect(redeemed.getByRole('button')).toHaveCount(0);

  const revoked = list.locator('[data-status="revoked"]');
  await expect(revoked).toContainText('Revoked');
  await expect(revoked.getByRole('button')).toHaveCount(0);
});

test('a key, and all unused keys, are copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await partnerWithKeys(true);
  await page.goto('/en/partner');
  const list = page.getByRole('list', { name: 'Your keys' });

  await list.locator('[data-status="active"]').first().getByRole('button', { name: 'Copy' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(UNUSED[0]);

  await page.getByRole('button', { name: 'Copy all unused' }).click();
  await expect(page.getByRole('button', { name: 'Copied' }).first()).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(UNUSED.join('\n'));
});

test('the unused keys download as a text file', async ({ page }) => {
  await partnerWithKeys(true);
  await page.goto('/en/partner');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download .txt' }).click();
  const file = await downloading;
  expect(file.suggestedFilename()).toBe('duality-keys.txt');
  expect(await readFile((await file.path())!, 'utf8')).toBe(`${UNUSED.join('\n')}\n`);
});
