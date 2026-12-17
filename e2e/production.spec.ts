// Run against a production build (`next build` + `next start`, the "production" project of
// playwright.config.ts): some failures exist only there. The landing pages once answered 500 in
// production while `next dev` rendered them (an import cycle with an asynchronous module).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { windowsContext } from './fixtures';
import { LANDING_KINDS, LANDING_LOCALES, LANDING_PAGES, type LandingRef } from '../src/data/landing-pages';

// A page is published when its English text is in content/landing (src/lib/landing/content.ts).
const published = ({ kind, slug }: LandingRef) =>
  fs.existsSync(path.join(process.cwd(), 'content/landing', kind, `${slug}.en.json`));

// Every language the pages are written in, and one that reads them in English.
const LOCALES = [...LANDING_LOCALES, 'es'];

test('every landing hub and page answers 200 when published and 404 otherwise', async ({ request }) => {
  const expected = [
    ...LANDING_KINDS.map((kind) => ({
      path: `/${kind}`,
      status: LANDING_PAGES.some((page) => page.kind === kind && published(page)) ? 200 : 404,
    })),
    ...LANDING_PAGES.map((page) => ({ path: `/${page.kind}/${page.slug}`, status: published(page) ? 200 : 404 })),
  ];
  for (const locale of LOCALES) {
    for (const { path: pagePath, status } of expected) {
      const url = `/${locale}${pagePath}`;
      expect((await request.get(url)).status(), url).toBe(status);
    }
  }
});

test('the main pages answer 200', async ({ request }) => {
  for (const url of ['/en', '/ru', '/fa', '/en/pricing', '/en/blog', '/en/telegram']) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
});

test('the partner page answers 200 or 404, never an error', async ({ request }) => {
  // 404 until its text is in the assets with every term filled in (src/lib/partners/content.ts).
  expect([200, 404]).toContain((await request.get('/en/partners')).status());
});

// The production build runs without NEXT_PUBLIC_WINDOWS_ZIP_URL (playwright.config.ts): nothing
// offers or names Windows, and a Windows visitor is offered the default store.
test('without the Windows link the download page does not offer Windows', async ({ browser, baseURL }) => {
  const context = await windowsContext(browser, { baseURL });
  const page = await context.newPage();
  await page.goto('/en/download');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Download Duality VPN for iPhone, Android and Mac');
  await expect(main.getByRole('link', { name: 'Download from App Store' }).first()).toBeVisible();
  await expect(main.getByRole('link', { name: /Windows/ })).toHaveCount(0);
  await expect(main.getByText('SmartScreen')).toHaveCount(0);
  await context.close();
});

// The production build runs without NEXT_PUBLIC_DNS_LEAK_API_URL (playwright.config.ts): the DNS
// leak test has no page, and neither the sitemap nor the other tools point to it.
test('without its service the DNS leak test is not built', async ({ request, page }) => {
  expect((await request.get('/en/tools/dns-leak-test')).status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/tools/dns-leak-test');
  for (const tool of ['/en/tools/ip-leak-test', '/en/tools/what-is-my-ip']) {
    await page.goto(tool);
    await expect(page.locator('a[href$="/tools/dns-leak-test"]')).toHaveCount(0);
  }
});

test('the media kit answers 200 with its text and 404 without it', async ({ request }) => {
  // Published when its text is in content/creators (src/lib/creators/content.ts).
  const published = fs.existsSync(path.join(process.cwd(), 'content/creators/creators.en.json'));
  expect((await request.get('/en/creators')).status()).toBe(published ? 200 : 404);
});

test('the partner cabinet answers 200 whether the partner page is published or not', async ({ request }) => {
  expect((await request.get('/en/partner')).status()).toBe(200);
});

test('a share link answers 200 for any code and sends what is no code to the download page', async ({ request }) => {
  for (const url of ['/en/r/ANNABLOG', '/ru/r/anna2026', '/fa/r/TECH-50']) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
  const malformed = await request.get('/en/r/no%20code!', { maxRedirects: 0 });
  expect([307, 308]).toContain(malformed.status());
  expect(malformed.headers()['location']).toMatch(/\/en\/download$/);
});
