// The follower discount on the web: user-api's answer (GET /v1/code/discount, read on the server)
// is the one input; the Checkout Session applies its coupon and the plans show its price.
import { webDiscountOf } from '@/lib/checkout/discount';
import { subscriptionSessionParams } from '@/lib/checkout/session';
import { discountedCents } from '@/lib/pricing/discount';
import { formatMoney, formatUsd } from '@/lib/pricing/format';
import type { FollowerDiscount } from '@/lib/types/discount';
import { expect, test } from './fixtures';

const BUYER = { userId: '00000000-0000-0000-0000-000000000001' };
const SITE = 'http://localhost:3000';
const NONE: FollowerDiscount = { active: false, percent: null, expires_at: null, stripe_coupon_id: null };
const FOLLOWER: FollowerDiscount = {
  active: true,
  percent: 50,
  expires_at: '2030-01-01T00:00:00Z',
  stripe_coupon_id: 'example_follower_50',
};

test.describe('the session', () => {
  test('a follower with a coupon gets it as the one discount of the session', () => {
    const discount = webDiscountOf(FOLLOWER);
    const params = subscriptionSessionParams({ priceId: 'price_basic_month', buyer: BUYER, discount, siteUrl: SITE });

    expect(discount).toEqual({ couponId: 'example_follower_50', percent: 50 });
    expect(params).toEqual({
      mode: 'subscription',
      line_items: [{ price: 'price_basic_month', quantity: 1 }],
      success_url: `${SITE}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE}/profile/plans`,
      client_reference_id: BUYER.userId,
      metadata: { userId: BUYER.userId, customer_user_id: BUYER.userId },
      subscription_data: { metadata: { customer_user_id: BUYER.userId } },
      discounts: [{ coupon: 'example_follower_50' }],
    });
    expect(params).not.toHaveProperty('allow_promotion_codes');
    expect(params).not.toHaveProperty('customer_email');
  });

  test('without a discount, or without a coupon for Stripe, the session has none', () => {
    for (const answer of [NONE, { ...FOLLOWER, stripe_coupon_id: null }]) {
      const params = subscriptionSessionParams({
        priceId: 'price_basic_month',
        buyer: BUYER,
        discount: webDiscountOf(answer),
        siteUrl: SITE,
      });
      expect(params).not.toHaveProperty('discounts');
      expect(params.metadata).toEqual({ userId: BUYER.userId, customer_user_id: BUYER.userId });
    }
  });

  test('the price takes off the discount rounded to a whole cent, as Stripe applies percent_off', () => {
    expect(discountedCents(1235, 50)).toBe(617);
    expect(discountedCents(4321, 50)).toBe(2160);
    expect(discountedCents(1000, 50)).toBe(500);
    expect(discountedCents(999, 33)).toBe(669);
  });
});

test.describe('the site', () => {
  test('a follower gets the percent off from the server, anyone else none', async ({ request }) => {
    const as = (token?: string) =>
      request.get('/api/checkout/discount', token ? { headers: { cookie: `access_token=${token}` } } : {});
    expect(await (await as('test-follower')).json()).toEqual({ percent: 50 });
    expect(await (await as('test-access')).json()).toEqual({ percent: null });
    expect(await (await as()).json()).toEqual({ percent: null });
  });

  test('the plans show a follower the price the checkout charges', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'access_token', value: 'test-follower', url: baseURL! }]);
    await page.route('**/api/products', (route) =>
      route.fulfill({
        json: [product('basic', 'month', 1235), product('premium', 'month', 1000)],
      }),
    );
    await page.goto('/en/profile/plans');
    const basic = page.getByRole('radio').filter({ has: page.getByRole('heading', { name: 'Basic', exact: true }) });

    await expect(basic).toContainText(formatUsd(discountedCents(1235, 50) / 100));
    await expect(basic.locator('s')).toHaveText(formatUsd(12.35)); // price-check-ignore: test data, not a price
    await expect(basic).toContainText(`50% off the first payment with your code. Then ${formatUsd(12.35)}.`); // price-check-ignore: test data
  });

  test('a method without a provider shows its price and then that it is temporarily unavailable', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([{ name: 'access_token', value: 'test-access', url: baseURL! }]);
    await page.route('**/api/products', (route) => route.fulfill({ json: [product('premium', 'month', 1000)] }));
    await page.goto('/en/profile/plans');
    await page
      .getByRole('radio')
      .filter({ has: page.getByRole('heading', { name: 'Premium', exact: true }) })
      .click();
    const price = formatMoney(500, 'RUB', 'en'); // price-check-ignore: test data, the mock's price
    await page.getByText(`Test method · ${price}`).click();
    await page.getByRole('button', { name: `Go to payment · ${price}` }).click();

    await expect(page.getByRole('heading', { name: 'Payment is temporarily unavailable' })).toBeVisible();
    await expect(
      page.getByText(/Payment with Test method is temporarily unavailable\. No payment was taken\./),
    ).toBeVisible();

    // The dialog sits in the middle of the screen, whatever the page around it is laid out with,
    // and each of its buttons keeps its label on one line.
    const dialog = page.getByRole('dialog', { name: 'Payment is temporarily unavailable' });
    const box = (await dialog.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(2);
    expect(Math.abs(box.y + box.height / 2 - viewport.height / 2)).toBeLessThanOrEqual(2);
    for (const button of await dialog.getByRole('button').all()) {
      const fits = await button.evaluate((el) => el.scrollWidth <= el.clientWidth && getComputedStyle(el).whiteSpace === 'nowrap');
      expect(fits).toBe(true);
    }
  });

  test('a method a provider takes opens the provider page in this tab', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: 'access_token', value: 'test-access', url: baseURL! }]);
    await page.route('**/api/products', (route) => route.fulfill({ json: [product('premium', 'month', 1000)] }));
    await page.route('https://pay.example.test/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Provider page</h1>' }),
    );
    await page.goto('/en/profile/plans');
    await page
      .getByRole('radio')
      .filter({ has: page.getByRole('heading', { name: 'Premium', exact: true }) })
      .click();
    const price = formatMoney(500, 'RUB', 'en'); // price-check-ignore: test data, the mock's price
    await page.getByText(`Test paid method · ${price}`).click();
    await page.getByRole('button', { name: `Go to payment · ${price}` }).click();

    await expect(page).toHaveURL('https://pay.example.test/checkout/1');
    await expect(page.getByRole('heading', { name: 'Provider page' })).toBeVisible();
  });

  test('a checkout needs a signed-in user', async ({ request }) => {
    const response = await request.post('/api/checkout_sessions', { data: { priceId: 'price_basic_month' } });
    expect(response.status()).toBe(401);
  });
});

function product(planType: string, interval: 'month' | 'year', cents: number) {
  return {
    id: `prod_${planType}_${interval}`,
    name: `${planType} ${interval}`,
    description: null,
    images: [],
    active: true,
    metadata: { billingType: 'subscription', planType },
    default_price: {
      id: `price_${planType}_${interval}`,
      unit_amount: cents,
      currency: 'usd',
      recurring: { interval },
    },
  };
}
