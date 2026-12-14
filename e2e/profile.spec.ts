import { formatUsd } from '@/lib/pricing/format';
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

test('profile shows the e-mail and the plan', async ({ page }) => {
  await page.goto('/en/profile');
  await expect(page.locator('input[value="user@example.com"]')).toBeVisible();
  await expect(page.getByText('basic', { exact: true })).toBeVisible();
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
