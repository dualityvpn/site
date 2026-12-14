// A partner's share link, /r/<CODE> (src/lib/partners/share.ts), and the "Become a partner" button.
import { plans, products } from 'duality-config';
import { z } from 'zod';
import { expect, test } from './fixtures';
import { EXAMPLE_ENV } from './env';

// The offer the page states, read as the site reads it: the days of partners.followerPremiumTrial when the
// catalogue has it, else the GB of the one-time product of partners.codeBonusPackage.
function offerText(): string {
  const partners = z
    .object({
      partners: z
        .object({
          codeBonusPackage: z.string().optional(),
          followerPremiumTrial: z.object({ days: z.number() }).loose().optional(),
        })
        .loose()
        .optional(),
    })
    .parse(plans()).partners;
  if (partners?.followerPremiumTrial) return `get ${partners.followerPremiumTrial.days} days of Premium free`;
  const packageId = partners?.codeBonusPackage;
  const product = products().find((p) => p.internalPackageId === packageId && p.productType !== 'subscription');
  return product?.gbLimit ? `get ${product.gbLimit} GB of traffic` : 'get extra traffic';
}

test('the share page recommends the app under the code, with the code applied to links that carry it', async ({
  page,
}) => {
  const response = await page.goto('/en/r/annablog');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ANNABLOG recommends Duality VPN');
  await expect(
    page.getByRole('paragraph').filter({ hasText: `Install the app with this code and ${offerText()}.` }),
  ).toBeVisible();
  await expect(page.getByText('Code applied')).toBeVisible();
  await expect(page.getByRole('textbox', { name: "Your friend's code" })).toHaveValue('ANNABLOG');
  const main = page.getByRole('main');

  await expect(main.getByRole('link', { name: 'Open in Telegram' })).toHaveAttribute(
    'href',
    `${EXAMPLE_ENV.NEXT_PUBLIC_TELEGRAM_BOT_URL}?start=ANNABLOG`,
  );
  // Both store buttons are the apps' OneLink with the code (the apps apply `code`), each with its own
  // store for a computer.
  const stores = [
    {
      name: 'Download from App Store',
      desktop: `https://apps.apple.com/app/id${EXAMPLE_ENV.NEXT_PUBLIC_APP_STORE_ID}`,
    },
    {
      name: 'Get it on Google Play',
      desktop: `https://play.google.com/store/apps/details?id=${EXAMPLE_ENV.NEXT_PUBLIC_ANDROID_PACKAGE}`,
    },
  ];
  for (const store of stores) {
    const link = new URL((await main.getByRole('link', { name: store.name }).getAttribute('href')) ?? '');
    expect(`${link.origin}${link.pathname}`).toBe(EXAMPLE_ENV.NEXT_PUBLIC_APP_ONELINK_URL);
    expect(Object.fromEntries(link.searchParams)).toEqual({
      pid: 'partner',
      c: 'ANNABLOG',
      code: 'ANNABLOG',
      utm_source: 'dualityvpn.io',
      utm_medium: 'partner',
      utm_campaign: 'ANNABLOG',
      af_web_dp: store.desktop,
    });
  }
  await expect(page.getByText('the app applies the code itself')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('the share page has the site points and a short FAQ', async ({ page }) => {
  await page.goto('/en/r/ANNA');
  await expect(page.getByRole('heading', { name: 'No browsing history logs' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Questions' })).toBeVisible();
  await page.getByRole('button', { name: 'Do you log any VPN activity?' }).click();
  await expect(page.getByText('On our VPN servers we do not log the sites you visit')).toBeVisible();
});

test('a partner with a display name is named on the page', async ({ page }) => {
  await page.goto('/en/r/maya');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maya Travels recommends Duality VPN');
  await expect(page.getByRole('textbox', { name: "Your friend's code" })).toHaveValue('MAYA');
});

test('an unknown code renders exactly as a known code without a name', async ({ page }) => {
  // In the mock LEON is a partner without a name and ZQXW no code at all: user-api answers both alike.
  const render = async (code: string) => {
    await page.goto(`/en/r/${code}`);
    return (await page.getByRole('main').innerHTML()).replaceAll(code, 'CODE');
  };
  expect(await render('ZQXW')).toBe(await render('LEON'));
});

test('the copy button copies the code', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en/r/ANNA2026');
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ANNA2026');
});

test('the share page is in the language of the locale', async ({ page }) => {
  await page.goto('/ru/r/ANNA');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ANNA рекомендует Duality VPN');
});

test('a share link without a locale opens in the visitor language', async ({ page }) => {
  await page.goto('/r/ANNA');
  await expect(page).toHaveURL(/\/en\/r\/ANNA$/);
});

test('a share link that is no code opens the download page', async ({ page }) => {
  await page.goto('/en/r/no%20code!');
  await expect(page).toHaveURL(/\/en\/download$/);
});

test('the partner page leads to the cabinet, where the code is issued', async ({ page }) => {
  // 404 until its text is in the assets with every term filled in (src/lib/partners/content.ts).
  const response = await page.goto('/en/partners');
  test.skip(response?.status() === 404, 'the partner page is not published in this build');
  await expect(page.getByRole('main').getByRole('link', { name: 'Get my partner code' }).first()).toHaveAttribute(
    'href',
    '/en/partner',
  );
});

test('the partner page leads with the payout terms, a worked example and the cabinet itself', async ({ page }) => {
  const response = await page.goto('/en/partners');
  test.skip(response?.status() === 404, 'the partner page is not published in this build');
  const terms = z
    .object({ partners: z.object({ payoutWithinDays: z.number(), minimumPayoutUsd: z.number() }).loose() })
    .parse(plans()).partners;
  const main = page.getByRole('main');
  await expect(main.getByText(`Paid within ${terms.payoutWithinDays} days`)).toBeVisible();
  await expect(main.getByText(`of your payout request, in USDC on Polygon (PoS), from $${terms.minimumPayoutUsd}.`)).toBeVisible();
  const example = main.getByRole('figure').filter({ hasText: 'One follower, worked out' });
  await expect(example.getByText('Payment 1')).toBeVisible();
  await expect(example.getByText('Your share of their first year')).toBeVisible();
  // The preview is the cabinet's own components with sample data, and nothing in it can be used.
  const preview = main.getByRole('figure').filter({ hasText: 'Your partner cabinet, with sample figures.' });
  await expect(preview.getByText('Not through a link')).toBeVisible();
  await expect(preview.locator('[inert]')).toHaveCount(1);
  const copy = preview.getByRole('button', { name: 'Copy code' });
  await copy.evaluate((button: HTMLElement) => button.focus());
  await expect(copy).not.toBeFocused();
});

test.describe('a tracked link', () => {
  const MOCK_API = 'http://127.0.0.1:4010';
  const clicksOf = async (slug: string) => {
    const answer = (await (await fetch(`${MOCK_API}/v1/partner/links`)).json()) as {
      data: { links: { slug: string; clicks: number }[] };
    };
    return answer.data.links.find((l) => l.slug === slug)?.clicks;
  };

  test.beforeEach(async () => {
    const seeded = await fetch(`${MOCK_API}/__mock/partner`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ state: 'earning', links: true }),
    });
    expect(seeded.ok).toBe(true);
  });

  test('carries its slug into the bot and the app links, and counts one click per visit', async ({ page }) => {
    const before = await clicksOf('k3x9p');
    await page.goto('/en/r/ANNA/k3x9p');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('recommends Duality VPN');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Open in Telegram' })).toHaveAttribute(
      'href',
      `${EXAMPLE_ENV.NEXT_PUBLIC_TELEGRAM_BOT_URL}?start=ANNA-k3x9p`,
    );
    const app = new URL((await main.getByRole('link', { name: 'Download from App Store' }).getAttribute('href')) ?? '');
    expect([
      app.searchParams.get('code'),
      app.searchParams.get('af_sub1'),
      app.searchParams.get('utm_content'),
    ]).toEqual(['ANNA', 'k3x9p', 'k3x9p']);
    await expect.poll(() => clicksOf('k3x9p')).toBe((before ?? 0) + 1);
    // A reload in the same tab is the same visit.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(1000);
    expect(await clicksOf('k3x9p')).toBe((before ?? 0) + 1);
  });

  test('an unknown slug renders as a known one, and a slug of no slug form goes to the code page', async ({ page }) => {
    const render = async (slug: string) => {
      await page.goto(`/en/r/ANNA/${slug}`);
      return (await page.getByRole('main').innerHTML()).replaceAll(slug, 'SLUG');
    };
    expect(await render('zzzzz')).toBe(await render('k3x9p'));
    await page.goto('/en/r/ANNA/not-a-slug!');
    await expect(page).toHaveURL(/\/en\/r\/ANNA$/);
  });
});
