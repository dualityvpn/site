// The media kit for a paid integration, /creators (src/lib/creators/content.ts), and its link on /partners.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from './fixtures';

// Published when its text is in content/creators; a build without the private assets has none.
const published = fs.existsSync(path.join(process.cwd(), 'content/creators/creators.en.json'));

test.describe('the media kit', () => {
  test.skip(!published, 'the media kit is not published in this build');

  test('every call to action opens the Telegram chat, in a new tab', async ({ page }) => {
    await page.goto('/en/creators');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const contacts = page.getByRole('main').locator('a[href^="https://t.me/"]');
    await expect(contacts).toHaveCount(2);
    for (const contact of await contacts.all()) {
      await expect(contact).toHaveAttribute('target', '_blank');
      await expect(contact).toHaveAttribute('rel', /noopener/);
    }
  });

  test('it reads English under every locale and points its canonical to the English page', async ({ page }) => {
    await page.goto('/es/creators');
    await expect(page.locator('[lang="en"]').first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/creators$/);
  });

  test('it fits a phone screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/en/creators');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(375);
  });

  test('the partner page links to it', async ({ page }) => {
    const response = await page.goto('/en/partners');
    test.skip(response?.status() === 404, 'the partner page is not published in this build');
    await page.getByRole('main').locator('a[href="/en/creators"]').click();
    await expect(page).toHaveURL(/\/en\/creators$/);
  });
});

test('without its text the page answers 404', async ({ request }) => {
  test.skip(published, 'the media kit is published in this build');
  expect((await request.get('/en/creators')).status()).toBe(404);
});
