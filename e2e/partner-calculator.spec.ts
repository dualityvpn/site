// The /partners earnings estimate (src/components/PartnersPage/EarningsCalculator, src/lib/partners/earnings.ts):
// monthly and yearly plans. A yearly customer's first fullSharePayments payments are its first years, at
// fullSharePercent of net; every later yearly renewal is at laterSharePercent.
import { expect, test } from './fixtures';
import { MONTHS, netOf, yearlyEstimate } from '@/lib/partners/earnings';
import type { PartnerTerms } from '@/lib/pricing/catalog';

const TERMS: PartnerTerms = {
  attributionWindowDays: 30,
  fullSharePayments: 2,
  fullSharePercent: 100,
  laterSharePercent: 30,
  minimumPayoutUsd: 20,
  payoutDelayDays: 45,
  payoutWithinDays: 7,
};
/** One year of a plan, in test units: no catalogue price. */
const YEAR_CHARGE = 50;

test.describe('the yearly estimate', () => {
  test('years 1 and 2 at the full share of net, later years at the later share', () => {
    const estimate = yearlyEstimate(1, YEAR_CHARGE, TERMS);
    expect(estimate.fullYear).toBeCloseTo(netOf(YEAR_CHARGE));
    expect(estimate.laterYear).toBeCloseTo(netOf(YEAR_CHARGE) * 0.3);
  });

  test('the first year is a year of new subscribers each paying its first year', () => {
    const estimate = yearlyEstimate(7, YEAR_CHARGE, TERMS);
    expect(estimate.firstYear).toBeCloseTo(7 * MONTHS * estimate.fullYear);
  });
});

/** A card's formatted dollar figure as a number. */
const usd = (text: string | null) => Number((text ?? '').replace(/[^\d.]/g, ''));

test('the calculator offers yearly plans and says what a year brings', async ({ page }) => {
  const response = await page.goto('/en/partners');
  // The page is published only with its text in the private assets (src/lib/partners/content.ts).
  test.skip(response?.status() === 404, '/partners is not published without the private assets');

  const results = page.locator('dl[aria-live="polite"]');
  await expect(results).toContainText('Your first month');
  await expect(page.getByRole('radio', { name: /^Basic .* a month$/ })).toBeChecked();

  await page.locator('label', { has: page.getByRole('radio', { name: 'Yearly' }) }).click();
  await expect(page.getByRole('radio', { name: /^Basic .* a year$/ })).toBeChecked();
  await expect(results).not.toContainText('month');
  await expect(results).toContainText('Your first year');
  await expect(results).toContainText(/One subscriber, in (year 1|each of years 1)/);
  await expect(results).toContainText(/One subscriber, per year from year \d+/);

  const values = await results.locator('dd').allTextContents();
  const subscribers = Number(await page.locator('output').textContent());
  const [firstYear, fullYear, laterYear] = values.map(usd);
  // Each card is rounded to the cent: the first year may differ by half a cent per subscriber's payment.
  expect(Math.abs(firstYear - subscribers * MONTHS * fullYear)).toBeLessThanOrEqual(
    subscribers * MONTHS * 0.005 + 0.01,
  );
  expect(laterYear).toBeLessThan(fullYear);

  // Premium yearly costs more than Basic yearly, and the estimate follows it.
  await page.locator('label', { has: page.getByRole('radio', { name: /^Premium/ }) }).click();
  await expect(page.getByRole('radio', { name: /^Premium .* a year$/ })).toBeChecked();
  const premiumFullYear = usd(await results.locator('dd').nth(1).textContent());
  expect(premiumFullYear).toBeGreaterThan(fullYear);
});
