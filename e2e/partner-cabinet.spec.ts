// The partner cabinet, /partner (src/components/PartnerCabinet): the code issued on the site, the
// counts, the wallet and the payout request, against the partner endpoints of e2e/mock-api.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { plans } from 'duality-config';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// The kit is shown when its text is in content/partners; a build without the private assets has none.
const kitPublished = fs.existsSync(path.join(process.cwd(), 'content/partners/kit.en.json'));

const MOCK_API = 'http://127.0.0.1:4010';
// Addresses for USDC on Polygon (PoS), and a USDT TRC-20 one, which is no longer taken.
const WALLET = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
const TRC20_WALLET = 'TJCnKsPa7y5okkXvQAidZBzqx3QyQ6sxMW';
// The Partner Terms version a partner accepts, as the dev server reads the catalogue; none: nothing is asked.
const TERMS_VERSION = plans().partners?.termsVersion;
const TERMS_LABEL = `I accept the Partner Terms v${TERMS_VERSION}`;

/**
 * Puts the mock account in a partner state: none (no partner), new, earning or ready (a payout due).
 * outdatedWallet: the saved address is a USDT TRC-20 one, which user-api answers as none.
 */
async function partnerState(
  state: 'none' | 'new' | 'earning' | 'ready',
  options: { outdatedWallet?: boolean; termsAccepted?: boolean } = {},
) {
  const response = await fetch(`${MOCK_API}/__mock/partner`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ state, ...options }),
  });
  expect(response.ok).toBe(true);
}

/** Ticks the Partner Terms checkbox of the join step when the catalogue asks for an acceptance. */
async function acceptTermsToJoin(page: Page) {
  if (!TERMS_VERSION) return;
  const button = page.getByRole('button', { name: 'Get my partner code' });
  await expect(button).toBeDisabled();
  await page.getByRole('checkbox', { name: TERMS_LABEL }).check();
  await expect(button).toBeEnabled();
}

test.describe('signed out', () => {
  test('the cabinet asks to sign in with the site account', async ({ page }) => {
    await page.goto('/en/partner');
    await expect(page.getByRole('heading', { name: 'Sign in to get your partner code' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' }).last()).toHaveAttribute(
      'href',
      '/en/signin?next=%2Fpartner',
    );
    await expect(page.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/en/registration?next=%2Fpartner',
    );
  });
});

test.describe('signed in', () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: 'access_token', value: 'test-access', url: baseURL! }]);
  });

  test('the join step links to the program terms, or to /partners while they are not published', async ({ page }) => {
    await partnerState('none');
    await page.goto('/en/partner');
    const link = TERMS_VERSION
      ? page.getByRole('link', { name: `Partner Terms v${TERMS_VERSION}` })
      : page.getByRole('link', { name: 'terms of the partner program' });
    await expect(link).toHaveAttribute('href', /^\/en\/partners(\/terms)?$/);
    if (TERMS_VERSION) await expect(link).toHaveAttribute('target', '_blank');
    else await expect(page.getByRole('checkbox')).toHaveCount(0);
  });

  test('one click issues the code, shown with the share link', async ({ page }) => {
    await partnerState('none');
    await page.goto('/en/partner');
    await acceptTermsToJoin(page);
    await page.getByRole('button', { name: 'Get my partner code' }).click();
    // The code, not the display-name preview below it ("ANNA recommends Duality VPN").
    await expect(page.getByRole('paragraph').filter({ hasText: /^ANNA$/ })).toBeVisible();
    await expect(page.getByText('dualityvpn.io/r/ANNA', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open your page' })).toHaveAttribute(
      'href',
      'https://dualityvpn.io/r/ANNA',
    );
    await expect(page.getByText('No sales yet')).toBeVisible();
  });

  test('a partner from before the current Partner Terms accepts them in a banner', async ({ page }) => {
    test.skip(!TERMS_VERSION, 'the catalogue asks for no acceptance');
    await partnerState('new', { termsAccepted: false });
    await page.goto('/en/partner');
    const banner = page.getByRole('region', { name: `Accept the Partner Terms v${TERMS_VERSION}` });
    const accept = banner.getByRole('button', { name: 'Accept' });
    await expect(accept).toBeDisabled();
    await banner.getByRole('checkbox', { name: TERMS_LABEL }).check();
    await accept.click();
    await expect(banner).toHaveCount(0);
    await expect(page.getByRole('paragraph').filter({ hasText: /^ANNA$/ })).toBeVisible();
  });

  test('a partner who accepted the current Partner Terms sees no banner', async ({ page }) => {
    await partnerState('new');
    await page.goto('/en/partner');
    await expect(page.getByRole('paragraph').filter({ hasText: /^ANNA$/ })).toBeVisible();
    await expect(page.getByRole('checkbox')).toHaveCount(0);
  });

  test('a wallet that is no Polygon address is refused, a valid one is saved', async ({ page }) => {
    await partnerState('new');
    await page.goto('/en/partner');
    const field = page.getByLabel('USDC address on Polygon (PoS)');
    for (const refused of ['0x1234', TRC20_WALLET, `0x${'0'.repeat(40)}`]) {
      await field.fill(refused);
      await page.getByRole('button', { name: 'Save wallet' }).click();
      await expect(page.getByText('This is not a Polygon address', { exact: false })).toBeVisible();
    }
    await field.fill(WALLET);
    await page.getByRole('button', { name: 'Save wallet' }).click();
    await expect(page.getByText(WALLET, { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Change wallet' })).toBeVisible();
  });

  test('a saved TRC-20 address is not shown, and a USDC address is asked for', async ({ page }) => {
    await partnerState('ready', { outdatedWallet: true });
    await page.goto('/en/partner');
    await expect(page.getByText('We now pay in USDC on Polygon (PoS).', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Request/ })).toHaveCount(0);
    await page.getByLabel('USDC address on Polygon (PoS)').fill(WALLET);
    await page.getByRole('button', { name: 'Save wallet' }).click();
    await expect(page.getByText(WALLET, { exact: true })).toBeVisible();
    await expect(page.getByText('We now pay in USDC on Polygon (PoS).', { exact: false })).toHaveCount(0);
  });

  test('a paid payout links to its Polygon transaction', async ({ page }) => {
    await partnerState('earning');
    await page.goto('/en/partner');
    await expect(page.getByRole('link', { name: 'View the transaction' }).first()).toHaveAttribute(
      'href',
      `https://polygonscan.com/tx/0x${'a'.repeat(64)}`,
    );
  });

  test('a balance below the minimum shows how far it is', async ({ page }) => {
    await partnerState('earning');
    await page.goto('/en/partner');
    await expect(page.getByText('$12.40 of $20.00')).toBeVisible(); // price-check-ignore: test data, not a price
    await expect(page.getByRole('button', { name: /^Request/ })).toHaveCount(0);
    await expect(page.getByText('Payment 3')).toBeVisible();
    await expect(page.getByText('Refund')).toBeVisible();
    await expect(page.getByText('9', { exact: true })).toBeVisible();
  });

  test('an available balance is requested and then shown as pending', async ({ page }) => {
    await partnerState('ready');
    await page.goto('/en/partner');
    await page.getByRole('button', { name: 'Request $48.60' }).click(); // price-check-ignore: test data, not a price
    await expect(page.getByText('$48.60 requested').first()).toBeVisible(); // price-check-ignore: test data, not a price
    await expect(page.getByText(/We send it by/)).toBeVisible();
  });

  test('another locale opens the English cabinet', async ({ page }) => {
    await partnerState('new');
    await page.goto('/ru/partner');
    await expect(page).toHaveURL(/\/en\/partner$/);
  });

  test('the partner names the follower page; an empty name puts the code back', async ({ page }) => {
    await partnerState('new');
    await page.goto('/en/partner');
    const field = page.getByRole('textbox', { name: 'Display name' });
    await field.fill('Anna Reviews');
    await expect(page.getByText('Anna Reviews recommends Duality VPN')).toBeVisible();
    await page.getByRole('button', { name: 'Save name' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toBeVisible();
    await page.reload();
    await expect(field).toHaveValue('Anna Reviews');

    await field.fill('www.example.com');
    await page.getByRole('button', { name: 'Save name' }).click();
    await expect(page.getByText('Web addresses are not allowed')).toBeVisible();

    await field.fill('');
    await page.getByRole('button', { name: 'Save name' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toBeVisible();
    await expect(page.getByText('ANNA recommends Duality VPN')).toBeVisible();
  });

  test('a tracked link is made per placement, counted apart from the code, and removed', async ({ page }) => {
    await partnerState('earning');
    await page.goto('/en/partner');
    const panel = page.locator('div', { has: page.getByRole('heading', { name: 'Tracked links' }) }).last();
    await expect(panel.getByText('No links yet')).toBeVisible();
    await panel.getByRole('textbox', { name: 'Where you post it' }).fill('YouTube video 12 Dec');
    await panel.getByRole('button', { name: 'Create link' }).click();
    const row = panel.getByRole('row', { name: /YouTube video 12 Dec/ });
    await expect(row).toBeVisible();
    await expect(row.getByText(/^dualityvpn\.io\/r\/ANNA\/[a-z2-9]{5}$/)).toBeVisible();
    await expect(panel.getByRole('row', { name: /Not through a link/ })).toContainText('37');
    await expect(panel.getByText('Payments and your earnings are counted by code')).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: 'Remove' }).click();
    await expect(panel.getByText('No links yet')).toBeVisible();
  });

  test('the creative kit fills in the code and the chosen link, and copies a text', async ({ page, context }) => {
    test.skip(!kitPublished, 'the creative kit is not published in this build');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await partnerState('earning');
    await page.goto('/en/partner');
    await expect(page.getByRole('heading', { name: 'Ready to post' })).toBeVisible();
    const post = page.locator('[data-kit="telegram"]');
    await expect(post).toContainText('#ad');
    await expect(post).toContainText('ANNA');
    await expect(post).toContainText('https://dualityvpn.io/r/ANNA');
    await expect(post).not.toContainText('{code}');

    // A tracked link chosen for the texts goes into them.
    await page.getByRole('textbox', { name: 'Where you post it' }).fill('Telegram post 12 Dec');
    await page.getByRole('button', { name: 'Create link' }).click();
    await page.getByLabel('Link in the texts').selectOption({ label: 'Telegram post 12 Dec' });
    await expect(post).toContainText(/https:\/\/dualityvpn\.io\/r\/ANNA\/[a-z2-9]{5}/);

    await post.getByRole('button', { name: 'Copy' }).click();
    await expect(post.getByRole('button', { name: 'Copied' })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(/^#ad[\s\S]*ANNA[\s\S]*\/r\/ANNA\/[a-z2-9]{5}/);
    await expect(page.getByRole('link', { name: /Link preview/ })).toHaveAttribute('download', '');
  });
});
