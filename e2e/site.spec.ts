import { plans } from 'duality-config';
import { z } from 'zod';
import { expect, test } from './fixtures';

test('home renders', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  expect((await page.locator('main').innerText()).toLowerCase()).not.toContain('exit point');
});

test('pricing shows the plans', async ({ page }) => {
  await page.goto('/en/pricing');
  const text = await page.locator('main').innerText();
  for (const plan of ['Free Plan', 'Basic', 'Premium']) expect(text).toContain(plan);
  expect(text.toLowerCase()).not.toContain('exit point');
});

test('pricing states the free allowance of the catalogue', async ({ page }) => {
  // The same catalogue as the dev server: the package reads DUALITY_CONFIG_CATALOG, or its own.
  const { welcomeGb, recurringMb, recurringTtlDays } = z
    .object({ welcomeGb: z.number(), recurringMb: z.number(), recurringTtlDays: z.number() })
    .parse(plans().plans.free);
  const period = recurringTtlDays === 1 ? 'every day' : `every ${recurringTtlDays} days`;
  await page.goto('/en/pricing');
  await expect(
    page.getByText(`Get ${welcomeGb} GB when you sign up, then ${recurringMb} MB ${period}`).first(),
  ).toBeVisible();
});

test('pricing switches between monthly and yearly', async ({ page }) => {
  await page.goto('/en/pricing');
  const yearly = page.getByRole('radio', { name: 'Yearly' }).first();
  await yearly.click();
  await expect(yearly).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('/year').first()).toBeVisible();
  await page.getByRole('radio', { name: 'Monthly' }).first().click();
  await expect(page.getByText('/month').first()).toBeVisible();
});

const stores = [
  {
    device: 'iPhone',
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    label: 'Download for iPhone',
  },
  {
    device: 'Android',
    ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile',
    label: 'Get it on Google Play',
  },
  {
    device: 'Mac',
    ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15',
    label: 'Download from App Store',
  },
  // Windows: e2e/config.spec.ts (with the Windows download) and e2e/production.spec.ts (without).
];

for (const { device, ua, label } of stores) {
  test(`download page offers the ${device} store`, async ({ browser }) => {
    const context = await browser.newContext({ userAgent: ua });
    const page = await context.newPage();
    await page.goto('/en/download');
    await expect(page.getByRole('link', { name: label }).first()).toBeVisible();
    await context.close();
  });
}

test('without a detected platform the download page offers every platform', async ({ browser }) => {
  const context = await browser.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120' });
  await context.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'Linux x86_64' }));
  const page = await context.newPage();
  await page.goto('/en/download');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { name: 'All platforms' })).toBeVisible();
  for (const platform of ['iPhone & iPad', 'Android', 'Mac', 'Windows']) {
    await expect(main.getByRole('heading', { level: 3, name: platform, exact: true })).toBeVisible();
  }
  await expect(main.getByRole('link', { name: 'Download for iPhone' })).toHaveCount(0);
  await context.close();
});

test('a detected platform gets its store first and the others as tiles', async ({ browser }) => {
  const context = await browser.newContext({ userAgent: stores[0].ua });
  const page = await context.newPage();
  await page.goto('/en/download');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { name: 'Other platforms' })).toBeVisible();
  await expect(main.getByRole('heading', { level: 3, name: 'iPhone & iPad' })).toHaveCount(0);
  await expect(main.getByRole('heading', { level: 3, name: 'Android', exact: true })).toBeVisible();
  await context.close();
});

test('routing shows the direct answer and describes its questions as a FAQPage', async ({ page }) => {
  await page.goto('/en/routing');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Keep the VPN on. Your bank app keeps working.');
  await expect(main.getByRole('heading', { name: 'Which VPNs have smart routing for banking and local sites?' })).toBeVisible();
  const data = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(data.some((text) => text.includes('"FAQPage"') && text.includes('Is this the same as split tunneling?'))).toBe(true);
});

test('header menu closes on route change', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await page.getByRole('link', { name: 'Pricing' }).last().click();
  await expect(page).toHaveURL(/\/en\/pricing$/);
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.goBack();
  await expect(page).toHaveURL(/\/en$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

const SOURCE_CODE = 'https://github.com/dualityvpn';

for (const path of ['/en', '/en/blog', '/en/pricing']) {
  test(`header links to the source code on ${path}`, async ({ page }) => {
    await page.goto(path);
    const badge = page.locator('header').getByRole('link', { name: /^Open source/ });
    await expect(badge).toBeVisible();
    await expect(badge).toHaveAttribute('href', SOURCE_CODE);
    await expect(badge).toHaveAttribute('rel', 'noopener');
  });
}

test('the source code link is in the header on a phone, as the mark alone on a narrow one', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');
  const badge = page.locator('header').getByRole('link', { name: /^Open source/ });
  await expect(badge).toBeVisible();
  await expect(badge).toContainText('Open source');
  await expect(badge).toHaveAttribute('href', SOURCE_CODE);

  await page.setViewportSize({ width: 320, height: 640 });
  await expect(badge).toBeVisible();
  await expect(badge.getByText('Open source')).toBeHidden();
});

test('the source code link is labelled in a right-to-left locale', async ({ page }) => {
  await page.goto('/ar');
  await expect(page.locator('header').getByRole('link', { name: /^مفتوح المصدر/ })).toHaveAttribute(
    'href',
    SOURCE_CODE,
  );
});

test('registration validates the fields', async ({ page }) => {
  await page.goto('/en/registration');
  await page.getByPlaceholder('Enter your e-mail').fill('not-an-email');
  await page.getByPlaceholder('Create a password').fill('short');
  await page.getByPlaceholder('Repeat password').fill('other');
  await page
    .locator('main')
    .getByRole('button', { name: /sign up|create/i })
    .click();
  await expect(page.getByText('Please enter a valid email')).toBeVisible();
  await expect(page.getByText('Password must be at least 8 characters')).toBeVisible();
});

test('registration accepts a password without digits and rejects one over 72 bytes', async ({ page }) => {
  await page.goto('/en/registration');
  await page.getByPlaceholder('Enter your e-mail').fill('new@example.com');
  await page.getByPlaceholder('Create a password').fill('я'.repeat(37));
  await page
    .locator('main')
    .getByRole('button', { name: /sign up|create/i })
    .click();
  await expect(page.getByText('Password is too long')).toBeVisible();

  await page.getByPlaceholder('Create a password').fill('onlyletters');
  await expect(page.getByText('Password is too long')).toBeHidden();
  await expect(page.getByText('Password must be at least 8 characters')).toBeHidden();
});

test('registration requires the policy checkboxes', async ({ page }) => {
  await page.goto('/en/registration');
  await page.getByPlaceholder('Enter your e-mail').fill('new@example.com');
  await page.getByPlaceholder('Create a password').fill('password123');
  await page.getByPlaceholder('Repeat password').fill('password123');
  await page
    .locator('main')
    .getByRole('button', { name: /sign up|create/i })
    .click();
  await expect(page.getByText('You must accept Terms & Conditions')).toBeVisible({ timeout: 5_000 });
});

test('login signs in and opens the profile', async ({ page, context }) => {
  await page.goto('/en/signin');
  await page.getByPlaceholder('Enter your e-mail').fill('user@example.com');
  await page.getByPlaceholder('Enter your password').fill('password123');
  await page.locator('main').getByRole('button', { name: 'Log In' }).click();
  await expect(page).toHaveURL(/\/profile$/);
  const cookies = await context.cookies();
  expect(cookies.find((c) => c.name === 'access_token')?.value).toBe('test-access');
});

test('login sends the e-mail lowercased and does not check the password length', async ({ page }) => {
  await page.goto('/en/signin');
  await page.getByPlaceholder('Enter your e-mail').fill('User@Example.com');
  await page.getByPlaceholder('Enter your password').fill('short');
  const request = page.waitForRequest('**/api/auth/login');
  await page.locator('main').getByRole('button', { name: 'Log In' }).click();
  expect((await request).postDataJSON()).toEqual({ username: 'user@example.com', password: 'short' });
});

test('a former page of one server country goes to its row of /servers', async ({ request }) => {
  const cases = {
    '/ru/servers/singapore': '/ru/servers#singapore',
    '/servers/germany': '/en/servers#germany',
    '/fa/servers/germany/': '/fa/servers#germany',
    '/en/servers/hong-kong': '/en/servers',
  };
  for (const [from, to] of Object.entries(cases)) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    const location = new URL(response.headers().location, 'http://site.test');
    expect(`${location.pathname}${location.hash}`, from).toBe(to);
  }
  expect((await request.get('/en/servers/atlantis', { maxRedirects: 0 })).status()).toBe(404);
});

test('a section without its own page goes to its first page', async ({ request }) => {
  const cases = {
    '/tools': '/en/tools/ip-leak-test',
    '/ru/tools': '/ru/tools/ip-leak-test',
    '/legal': '/en/legal/tos',
    '/pt/legal': '/pt/legal/tos',
  };
  for (const [from, to] of Object.entries(cases)) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(new URL(response.headers().location, 'http://site.test').pathname, from).toBe(to);
  }
});
