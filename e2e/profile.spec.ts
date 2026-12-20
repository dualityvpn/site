import { formatBytes, formatUsd } from '@/lib/pricing/format';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const stripeProduct = (planType: string, interval: 'month' | 'year', cents: number) => ({
  id: `prod_${planType}_${interval}`,
  name: `${planType} ${interval}`,
  description: null,
  images: [],
  active: true,
  metadata: { billingType: 'subscription', planType },
  default_price: { id: `price_${planType}_${interval}`, unit_amount: cents, currency: 'usd', recurring: { interval } },
});

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: 'access_token', value: 'test-access', url: baseURL! }]);
});

// A free account that has used two fifths of today's allowance.
const MB = 1024 ** 2;
const freeAccount = async (page: Page) => {
  await page.route('**/api/profile', (route) =>
    route.fulfill({
      json: {
        meta: null,
        data: {
          user_id: '00000000-0000-0000-0000-000000000002',
          email: 'free@example.com',
          is_verified: true,
          type: 'customer',
          status: { is_premium: false, is_lifetime: false, access_level_id: null, active_until: null },
          legal: { is_accepted_tos: true, is_accepted_privacy_policy: true, is_accepted_bandwidth_policy: true },
        },
      },
    }),
  );
  await page.route('**/api/profile/limits', (route) =>
    route.fulfill({
      json: {
        meta: null,
        data: {
          is_online: true,
          is_suspended: false,
          limits: {
            current_usage: 200 * MB,
            max_usage: 500 * MB,
            next_reset: new Date(Date.now() + 6 * 3600_000).toISOString(),
          },
        },
      },
    }),
  );
};

test('profile shows the e-mail and the plan', async ({ page }) => {
  await page.goto('/en/profile');
  const main = page.locator('main');
  await expect(main.getByText('user@example.com')).toBeVisible();
  await expect(main.getByText('Basic', { exact: true })).toBeVisible();
  await expect(main.getByText('No data limit')).toBeVisible();
  await expect(main.getByText(/^Active until /)).toBeVisible();
  await expect(main.getByRole('link', { name: 'Upgrade' })).toHaveCount(0);
});

test('a free account sees what is left today and the way to upgrade', async ({ page }) => {
  await freeAccount(page);
  await page.goto('/en/profile');
  const main = page.locator('main');
  await expect(main.getByText('Left today')).toBeVisible();
  await expect(main.getByText(formatBytes(300 * MB, 'en'))).toBeVisible();
  await expect(main.getByText(/^Resets in /)).toBeVisible();
  await expect(main.getByRole('link', { name: 'Upgrade' })).toHaveAttribute('href', '/en/profile/plans');
});

test('the header shows the account button without the e-mail', async ({ page }) => {
  await page.goto('/en/profile');
  const header = page.locator('header');
  const account = header.getByRole('button', { name: 'Account' });
  await expect(account).toBeVisible();
  await expect(account).toContainText('U');
  await expect(header.getByText('user@example.com')).toHaveCount(0);
  await account.click();
  await expect(header.getByRole('menuitem', { name: 'Plans' })).toHaveAttribute('href', '/en/profile/plans');
});

test('the code row redeems a code', async ({ page }) => {
  await page.route('**/api/code/redeem', (route) =>
    route.fulfill({
      json: {
        meta: null,
        data: {
          redeemed: {
            kind: 'referral',
            success: true,
            referrer_package_id: 'pkg_referrer',
            referred_package_id: 'pkg_referred',
            referrer_id: null,
          },
        },
      },
    }),
  );
  await page.goto('/en/profile');
  await page.locator('main').getByRole('button', { name: 'Enter' }).click();
  await page.getByPlaceholder('Your code').fill('FRIEND1');
  const request = page.waitForRequest('**/api/code/redeem');
  await page.getByRole('button', { name: 'Redeem' }).click();
  expect((await request).postDataJSON()).toEqual({ code: 'FRIEND1' });
  await expect(page.getByRole('status')).toContainText('Code applied');
});

test('change password sends a PATCH with the user-api fields', async ({ page }) => {
  await page.goto('/en/profile/password');
  await page.getByPlaceholder('Enter your current password').fill('oldpassword1');
  await page.getByPlaceholder('Enter your new password').fill('newpassword1');
  await page.getByPlaceholder('Confirm your new password').fill('newpassword1');
  const response = page.waitForResponse('**/api/profile/password');
  await page.getByRole('button', { name: /change|save|update/i }).click();
  expect((await response).ok()).toBe(true);
  const sent = (await response).request();
  expect(sent.method()).toBe('PATCH');
  expect(sent.postDataJSON()).toEqual({
    current_password: 'oldpassword1',
    new_password: 'newpassword1',
    confirm_password: 'newpassword1',
  });
});

test('change password accepts any current password and shows the server message', async ({ page }) => {
  await page.route('**/api/profile/password', (route) =>
    route.fulfill({ status: 400, json: { errors: [{ detail: 'Invalid current password' }] } }),
  );
  await page.goto('/en/profile/password');
  await page.getByPlaceholder('Enter your current password').fill('old');
  await page.getByPlaceholder('Enter your new password').fill('newpassword');
  await page.getByPlaceholder('Confirm your new password').fill('newpassword');
  await page.getByRole('button', { name: /change|save|update/i }).click();
  await expect(page.getByText('Invalid current password')).toBeVisible();
});

test('change e-mail sends a PATCH to the e-mail route', async ({ page }) => {
  await page.goto('/en/profile/email');
  await page.getByPlaceholder('Enter your new email').fill('new@example.com');
  const response = page.waitForResponse('**/api/profile/email');
  await page.getByRole('button', { name: /change|save|update/i }).click();
  expect((await response).ok()).toBe(true);
  const sent = (await response).request();
  expect(sent.method()).toBe('PATCH');
  expect(sent.postDataJSON()).toEqual({ email: 'new@example.com' });
});

test('delete account clears the session cookies', async ({ page, context }) => {
  await page.goto('/en/profile/delete');
  await page.getByRole('button', { name: 'Delete My Account' }).click();
  const response = page.waitForResponse('**/api/profile/delete');
  await page
    .getByRole('button', { name: /delete|confirm/i })
    .last()
    .click();
  expect((await response).ok()).toBe(true);
  await expect(page).toHaveURL(/\/en$/);
  const cookies = await context.cookies();
  expect(cookies.find((c) => c.name === 'access_token')).toBeUndefined();
});

test('plans show Stripe prices and the current plan badge on the held plan only', async ({ page }) => {
  await page.route('**/api/products', (route) =>
    route.fulfill({
      json: [
        stripeProduct('basic', 'month', 500),
        stripeProduct('basic', 'year', 4000),
        stripeProduct('premium', 'month', 1000),
        stripeProduct('premium', 'year', 8000),
      ],
    }),
  );
  await page.goto('/en/profile/plans');
  const basic = page.getByRole('radio').filter({ has: page.getByRole('heading', { name: 'Basic', exact: true }) });
  const premium = page.getByRole('radio').filter({ has: page.getByRole('heading', { name: 'Premium', exact: true }) });
  await expect(basic).toContainText(formatUsd(5));
  await expect(premium).toContainText(formatUsd(10));
  await expect(basic).toContainText('Current plan');
  await expect(premium).not.toContainText('Current plan');
});

test('plans show the free allowance and the chosen plan next to Subscribe', async ({ page }) => {
  await freeAccount(page);
  await page.route('**/api/products', (route) =>
    route.fulfill({
      json: [
        stripeProduct('basic', 'month', 500),
        stripeProduct('basic', 'year', 4000),
        stripeProduct('premium', 'month', 1000),
        stripeProduct('premium', 'year', 8000),
      ],
    }),
  );
  await page.goto('/en/profile/plans');
  await expect(page.getByText(/^You are on Free Plan: /)).toBeVisible();
  await page.getByRole('radio', { name: 'Yearly' }).click();
  await page
    .getByRole('radio')
    .filter({ has: page.getByRole('heading', { name: 'Premium', exact: true }) })
    .click();
  await expect(page.getByText(`Premium, yearly · ${formatUsd(80)}`)).toBeVisible();
  await page.getByText('Card', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Subscribe' })).toBeEnabled();
});
