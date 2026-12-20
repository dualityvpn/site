import { expect, test, windowsContext } from './fixtures';
import fs from 'node:fs';
import path from 'node:path';
import { EXAMPLE_ENV as env } from './env';

// Addresses and ids of the service come from the environment: the pages must show
// exactly what was injected.

test('download page links to the configured stores, APK and bot', async ({ page }) => {
  await page.goto('/en/download');
  const hrefs = await page.locator('main a[href^="http"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs).toContain(env.NEXT_PUBLIC_IOS_DOWNLOAD_URL);
  expect(hrefs).toContain(env.NEXT_PUBLIC_ANDROID_APK_URL);
  expect(hrefs).toContain(env.NEXT_PUBLIC_SIDEQUEST_URL);
  expect(hrefs).toContain(env.NEXT_PUBLIC_TELEGRAM_BOT_URL);
  expect(hrefs.some((href) => href?.includes(`play.google.com/store/apps/details?id=${env.NEXT_PUBLIC_ANDROID_PACKAGE}&`))).toBe(true);
});

test('download page offers the configured Windows zip, its checksum and the beta note', async ({ browser }) => {
  const context = await windowsContext(browser);
  const page = await context.newPage();
  await page.goto('/en/download');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Download Duality VPN for iPhone, Android, Mac and Windows');
  // The platform-detecting button, and the plain link everyone sees.
  await expect(main.getByRole('link', { name: 'Download for Windows (beta)' })).toHaveAttribute('href', env.NEXT_PUBLIC_WINDOWS_ZIP_URL);
  await expect(main.getByRole('link', { name: 'Windows (beta)', exact: true })).toHaveAttribute('href', env.NEXT_PUBLIC_WINDOWS_ZIP_URL);
  await expect(main.getByText('Windows shows a SmartScreen warning')).toBeVisible();
  await expect(main.getByRole('link', { name: 'SHA-256 checksum' })).toHaveAttribute(
    'href',
    `${env.NEXT_PUBLIC_WINDOWS_ZIP_URL}.sha256`,
  );
  // The announcement is linked only when the post is in the loaded content (private assets).
  const post = fs.existsSync(path.join(process.cwd(), 'content/blog/en/duality-vpn-for-windows-beta.md'));
  await expect(main.getByRole('link', { name: 'About the Windows beta' })).toHaveCount(post ? 1 : 0);
  await context.close();
});

test('the Windows note is shown in a right-to-left locale', async ({ page }) => {
  await page.goto('/fa/download');
  await expect(page.locator('main').getByText('هشدار SmartScreen')).toBeVisible();
  await expect(page.locator('main').getByRole('link', { name: 'Windows (بتا)', exact: true })).toBeVisible();
});

test('the FAQ names Windows when its download is configured', async ({ page }) => {
  await page.goto('/en/pricing');
  await expect(page.getByText('available on iOS, Android, macOS, and Windows (beta)')).toBeAttached();
});

test('footer links to the configured bot', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator(`footer a[href="${env.NEXT_PUBLIC_TELEGRAM_BOT_URL}"]`)).toBeVisible();
});

test('pages carry the configured tag manager id and App Store id', async ({ page }) => {
  await page.goto('/en');
  const html = await page.content();
  expect(html).toContain(env.NEXT_PUBLIC_GTM_ID);
  await expect(page.locator('meta[name="apple-itunes-app"]')).toHaveAttribute(
    'content',
    `app-id=${env.NEXT_PUBLIC_APP_STORE_ID}`,
  );
});

test('in-app terms page shows the configured support address', async ({ page }) => {
  await page.goto('/en/legal/tos');
  await expect(page.getByText(`Contact: ${env.NEXT_PUBLIC_SUPPORT_EMAIL}`)).toBeVisible();
});

test('account deletion page names the configured developer', async ({ page }) => {
  await page.goto('/en/delete_account');
  await expect(page.getByText(`app by ${env.NEXT_PUBLIC_APP_DEVELOPER},`)).toBeVisible();
});

test('assetlinks.json is built from the environment', async ({ request }) => {
  const response = await request.get('/.well-known/assetlinks.json');
  expect(response.status()).toBe(200);
  const [statement] = await response.json();
  expect(statement.target.package_name).toBe(env.NEXT_PUBLIC_ANDROID_PACKAGE);
  expect(statement.target.sha256_cert_fingerprints).toEqual([env.ANDROID_CERT_SHA256]);
});

test('apple-app-site-association is built from the environment', async ({ request }) => {
  const response = await request.get('/.well-known/apple-app-site-association', { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const body = await response.json();
  expect(body.applinks.details[0].appID).toBe(env.APPLE_APP_ID);
  expect(body.webcredentials.apps).toEqual([env.APPLE_APP_ID]);
});

test('the DNS leak test lists the resolvers its service saw, and the other tools link to it', async ({ page }) => {
  const api = env.NEXT_PUBLIC_DNS_LEAK_API_URL;
  const id = '0123456789abcdef';
  await page.route(`${api}/v1/tests`, (route) =>
    route.fulfill({ status: 201, json: { id, hosts: [`p0.${id}.leak.example.com`], expires_in: 300 } }),
  );
  // The lookup itself fails, as it does against the real service (the name has no address).
  await page.route(`https://p0.${id}.leak.example.com/`, (route) => route.abort('namenotresolved'));
  await page.route(`${api}/v1/tests/${id}`, (route) =>
    route.fulfill({
      json: { resolvers: [{ ip: '198.51.100.7', country: 'DE', asn: 64500, organization: 'Example Net' }] },
    }),
  );

  await page.goto('/en/tools/dns-leak-test');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('DNS Leak Test');
  await expect(main.getByText('198.51.100.7')).toBeVisible();
  await expect(main.getByText('Example Net · AS64500 · Germany')).toBeVisible();
  await expect(main.getByRole('link', { name: 'IP leak test' })).toHaveAttribute('href', '/en/tools/ip-leak-test');
  await expect(main.getByRole('link', { name: 'What is my IP address?' })).toHaveAttribute(
    'href',
    '/en/tools/what-is-my-ip',
  );

  await page.goto('/en/tools/ip-leak-test');
  await expect(page.locator('main').getByRole('link', { name: 'DNS leak test' })).toHaveAttribute(
    'href',
    '/en/tools/dns-leak-test',
  );

  await page.goto('/en/tools/what-is-my-ip');
  await expect(page.locator('main a[href="/en/tools/dns-leak-test"]')).toHaveCount(1);
});
