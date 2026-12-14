// The router guide, /router (src/lib/router/content.ts), and its installer, /router.sh (public/router.sh).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from './fixtures';
import { EXAMPLE_ENV } from './env';

// Published when its text is in content/router; a build without the private assets has none.
const englishFile = path.join(process.cwd(), 'content/router/router.en.json');
const published = fs.existsSync(englishFile);

/** The button labels of the English steps that open the Telegram bot (none in texts before the `link` field). */
const botLinkLabels = (): string[] => {
  const content = JSON.parse(fs.readFileSync(englishFile, 'utf8')) as {
    steps: { items: { link?: { to: string; label: string } }[] };
  };
  return content.steps.items.flatMap(({ link }) => (link?.to === 'telegramBot' ? [link.label] : []));
};

test('the installer is served as a shell script', async ({ request }) => {
  const response = await request.get('/router.sh');
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body.startsWith('#!/bin/sh')).toBe(true);
  expect(body).toContain('/v1/sub/');
});

test.describe('the router guide', () => {
  test.skip(!published, 'the router guide is not published in this build');

  test('the install step shows the command that downloads the installer, with a copy button', async ({ page }) => {
    await page.goto('/en/router');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const commands = page.getByRole('main').locator('input[readonly]');
    await expect(commands.first()).toHaveValue(/^wget -qO \/tmp\/duality\.sh https?:\/\/\S+\/router\.sh && sh \/tmp\/duality\.sh$/);
    await expect(commands).toHaveCount(4);
    await expect(page.getByRole('main').getByRole('button', { name: 'Copy' })).toHaveCount(4);
  });

  test('a step opens the Telegram bot in a new tab', async ({ page }) => {
    const labels = botLinkLabels();
    test.skip(labels.length === 0, 'no step of this text links to the bot');
    await page.goto('/en/router');
    const steps = page.getByRole('main').getByRole('listitem');
    for (const label of labels) {
      const link = steps.getByRole('link', { name: label, exact: true });
      await expect(link).toHaveAttribute('href', EXAMPLE_ENV.NEXT_PUBLIC_TELEGRAM_BOT_URL);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('it is written in every locale and is its own canonical there', async ({ page }) => {
    for (const locale of ['ru', 'fa']) {
      await page.goto(`/${locale}/router`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/${locale}/router$`));
    }
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(/router/i);
  });

  test('a command reads left to right on a right-to-left page', async ({ page }) => {
    await page.goto('/ar/router');
    const direction = await page.getByRole('main').locator('input[readonly]').first()
      .evaluate((input) => getComputedStyle(input).direction);
    expect(direction).toBe('ltr');
  });

  test('the menu of the download button leads to it', async ({ page }) => {
    for (const pagePath of ['/ru', '/ru/download']) {
      await page.goto(pagePath);
      await page.getByRole('button', { name: 'Другие платформы' }).first().click();
      const item = page.getByRole('menuitem', { name: 'Установить на роутер' });
      await expect(item).toHaveAttribute('href', '/ru/router');
    }
  });

  test('it fits a phone screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/en/router');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(375);
  });
});

test('without its text the page answers 404', async ({ request }) => {
  test.skip(published, 'the router guide is published in this build');
  expect((await request.get('/en/router')).status()).toBe(404);
});
