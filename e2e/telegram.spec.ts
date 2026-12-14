import type { BrowserContext, Page } from '@playwright/test';
import { formatMoney } from '@/lib/pricing/format';
import { test as base, expect } from './fixtures';

// The Mini App with the dev mock (NEXT_PUBLIC_TELEGRAM_DEV_MOCK=1): fake Telegram, fixture API.
// Every test also fails on a console error.
const test = base.extend<{ noConsoleErrors: void }>({
  noConsoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const mainButton = (page: Page) => page.locator('[data-dev-mock="main"]');

test('new user accepts the terms and gets the access screen', async ({ page }) => {
  await page.goto('/en/telegram?tgmock=new');
  await expect(page.getByRole('heading', { name: 'Before you start' })).toBeVisible();
  for (const label of ['Terms of Service', 'Privacy Policy', 'Bandwidth Policy']) {
    await page.getByText(`I accept the ${label}`).click();
  }
  await mainButton(page).click();
  await expect(page.getByRole('heading', { name: 'My access' })).toBeVisible();
});

test('access screen: free plan', async ({ page }) => {
  await page.goto('/en/telegram');
  await expect(page.getByText('Free access. Choose a plan for unlimited data.')).toBeVisible();
  await expect(mainButton(page)).toContainText('Choose a plan');
});

test('access screen: renewing subscription', async ({ page }) => {
  await page.goto('/en/telegram?tgsub=renewing');
  await expect(page.getByText(/^Renews on /)).toBeVisible();
  await expect(page.getByText('To cancel, open Telegram').first()).toBeVisible();
  await expect(mainButton(page)).toBeHidden();
});

test('access screen: cancelled subscription', async ({ page }) => {
  await page.goto('/en/telegram?tgsub=cancelled');
  await expect(page.getByText(/^Your plan ends on /)).toBeVisible();
  await expect(mainButton(page)).toContainText('Choose a plan');
});

test('regenerate link issues a new URL', async ({ page }) => {
  await page.goto('/en/telegram');
  const link = page.getByRole('textbox', { name: 'Your connection link' });
  const before = await link.inputValue();
  await page.getByRole('button', { name: 'Regenerate link' }).click();
  await page.getByRole('button', { name: 'Regenerate link' }).last().click();
  await expect(page.getByText('Done. Add the new link to your VPN apps.')).toBeVisible();
  await expect(link).not.toHaveValue(before);
});

test('plans: Stars is chosen first and its plan is paid with the invoice', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/en/telegram/plans');
  await expect(page.getByRole('radio', { name: /Telegram Stars/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /Basic · 1 month/ })).toBeChecked();
  await expect(mainButton(page)).toHaveText('[mock] Subscribe · 100 ⭐ / month');
  await expect(page.getByRole('button', { name: /Go to payment/ })).toHaveCount(0);
  await mainButton(page).click();
  await expect(page.getByRole('heading', { name: 'My access' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/^Renews on /)).toBeVisible();
});

// The mock API's method: no provider, a price of the monthly Premium plan only.
const methodPrice = formatMoney(500, 'RUB', 'en'); // price-check-ignore: test data, the mock's price

// The methods are read with the site's session (the access_token cookie), as in Telegram after sign-in.
const signIn = (context: BrowserContext, baseURL: string | undefined) =>
  context.addCookies([{ name: 'access_token', value: 'test-access', url: baseURL! }]);

test('plans: another payment method lists its own plans and the one button pays with it', async ({
  page,
  context,
  baseURL,
}) => {
  await signIn(context, baseURL);
  await page.goto('/en/telegram/plans');
  const plans = page.getByRole('radiogroup', { name: 'Plan' });
  await expect(plans.getByRole('radio')).toHaveCount(1);
  await expect(plans).toContainText('Basic · 1 month');

  await page.getByRole('radio', { name: /Test method/ }).check();
  await expect(plans.getByRole('radio', { name: /Premium · 1 month/ })).toBeChecked();
  await expect(plans).not.toContainText('Basic');
  await expect(plans).toContainText(methodPrice);
  await expect(mainButton(page)).toHaveText(`[mock] Pay · ${methodPrice}`);

  await page.getByRole('radio', { name: /Telegram Stars/ }).check();
  await expect(plans).toContainText('Basic · 1 month');
  await expect(mainButton(page)).toHaveText('[mock] Subscribe · 100 ⭐ / month');
});

test('plans: a method that cannot be paid with yet says so and takes nothing', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL);
  let invoices = 0;
  page.on('dialog', (dialog) => {
    invoices++;
    return dialog.dismiss();
  });
  await page.goto('/en/telegram/plans');
  await page.getByRole('radio', { name: /Test method/ }).check();
  await mainButton(page).click();
  await expect(page.getByRole('heading', { name: 'Payment is temporarily unavailable' })).toBeVisible();
  await expect(
    page.getByText(/Payment with Test method is temporarily unavailable\. No payment was taken\./),
  ).toBeVisible();
  expect(invoices).toBe(0);
});

test('plans: a method a provider takes opens its page through Telegram, not inside the Mini App', async ({
  page,
  context,
  baseURL,
}) => {
  await signIn(context, baseURL);
  await context.route('https://pay.example.test/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>Provider page</h1>' }),
  );
  await page.goto('/en/telegram/plans');
  await page.getByRole('radio', { name: /Test paid method/ }).check();
  const opened = context.waitForEvent('page');
  await mainButton(page).click();

  // The dev mock's openLink opens a new window, as Telegram opens its browser; the Mini App stays where it was.
  expect((await opened).url()).toBe('https://pay.example.test/checkout/1');
  expect(page.url()).toContain('/en/telegram/plans');
});

test('a paid invoice that is not granted offers the way back, not Subscribe', async ({ page }) => {
  test.setTimeout(90_000);
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/en/telegram/plans?tgpay=nogrant');
  await mainButton(page).click();
  await expect(mainButton(page)).toContainText('Back to my access');
  await expect(page.getByText('Payment received, activating…')).toBeVisible();
  await expect(page.getByText(/If your plan does not appear in a few minutes, contact \/paysupport/)).toBeVisible({
    timeout: 45_000,
  });
  await expect(mainButton(page)).not.toContainText('Subscribe');
  await mainButton(page).click();
  await expect(page.getByRole('heading', { name: 'My access' })).toBeVisible();
  await expect(page.getByText(/If your plan does not appear in a few minutes/)).toBeVisible();
  await expect(mainButton(page)).toBeHidden();
});

test('Telegram language ru switches the locale', async ({ page }) => {
  await page.goto('/en/telegram?tglang=ru');
  await expect(page).toHaveURL(/\/ru\/telegram/);
  await expect(page.getByRole('heading', { name: 'Мой доступ' })).toBeVisible();
});

const redeemCode = async (page: Page, code: string) => {
  await page.getByRole('textbox', { name: 'Enter a code' }).fill(code);
  await page.getByRole('button', { name: 'Redeem' }).click();
};

test('a voucher key redeems a plan and the access screen reads it again', async ({ page }) => {
  await page.goto('/en/telegram');
  await expect(page.getByRole('button', { name: 'Redeem' })).toBeDisabled();
  await redeemCode(page, 'abcd-efgh-2345-6789');
  await expect(page.getByText(/^Code redeemed: Premium until /)).toBeVisible();
  await expect(page.getByText(/^Your plan ends on /)).toBeVisible();
});

test('a voucher key while a plan is active can be redeemed once it ends', async ({ page }) => {
  await page.goto('/en/telegram?tgsub=renewing');
  await redeemCode(page, 'ABCDEFGH23456789');
  await expect(
    page.getByText(
      'You already have an active subscription. Keep the code: you can redeem it once your current subscription ends.',
    ),
  ).toBeVisible();
});

test('a referral code applies; a wrong one and too many attempts are told apart', async ({ page }) => {
  await page.goto('/en/telegram');
  await redeemCode(page, 'FRIEND');
  await expect(page.getByText('Code applied. Bonus traffic has been added to your account.')).toBeVisible();
  await redeemCode(page, 'UNKNOWN');
  await expect(page.getByText('We couldn’t find this code. Check it and try again.')).toBeVisible();
  await redeemCode(page, 'TOOMANY');
  await expect(page.getByText('Too many attempts. Try again later.')).toBeVisible();
});

test('the code field speaks the app strings of the locale', async ({ page }) => {
  await page.goto('/ru/telegram?tglang=ru');
  await expect(page.getByRole('heading', { name: 'Ввести код' })).toBeVisible();
});
