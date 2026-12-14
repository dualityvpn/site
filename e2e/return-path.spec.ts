// Sign-in and sign-up return to where they were sent from (`/signin?next=/partner`), and only to a path
// of this site (src/lib/utils/return-path.ts): no open redirect.
import { expect, test } from './fixtures';
import { localizedReturnPath, returnTarget, safeReturnPath, withReturnPath } from '@/lib/utils/return-path';

const HOSTILE = [
  '//evil.com',
  '//evil.com/partner',
  'https://evil.com',
  'http://evil.com/partner',
  '/\\evil.com',
  '\\\\evil.com',
  '/%2F%2Fevil.com',
  '%2F%2Fevil.com',
  '/%5Cevil.com',
  '/%5C%5Cevil.com',
  '/%252F%252Fevil.com',
  'https:%2F%2Fevil.com',
  'javascript:alert(1)',
  '/\tevil.com',
  '/%09/evil.com',
  'partner',
  '',
  '/%E0%A4%A',
];

test.describe('the return path', () => {
  for (const value of HOSTILE) {
    test(`is refused: ${JSON.stringify(value)}`, () => {
      expect(safeReturnPath(value)).toBeUndefined();
      expect(returnTarget(value, 'en', '/profile')).toBe('/profile');
    });
  }

  test('is a path of this site, with its query', () => {
    expect(safeReturnPath('/partner')).toBe('/partner');
    expect(safeReturnPath('/ru/partner?tab=links')).toBe('/ru/partner?tab=links');
    expect(safeReturnPath(['/partner'])).toBeUndefined();
    expect(safeReturnPath(undefined)).toBeUndefined();
  });

  test('keeps the locale it names, or takes the page one', () => {
    expect(localizedReturnPath('/partner', 'ru')).toBe('/ru/partner');
    expect(localizedReturnPath('/es/partner', 'ru')).toBe('/es/partner');
    expect(localizedReturnPath('/press', 'en')).toBe('/en/press');
    expect(returnTarget('/partner', 'en', '/profile')).toBe('/en/partner');
  });

  test('is carried on a link', () => {
    expect(withReturnPath('/signin', '/partner')).toBe('/signin?next=%2Fpartner');
    expect(withReturnPath('/signin', undefined)).toBe('/signin');
  });
});

async function signIn(page: import('@playwright/test').Page) {
  await page.getByPlaceholder('Enter your e-mail').fill('user@example.com');
  await page.getByPlaceholder('Enter your password').fill('password123');
  await page.locator('main').getByRole('button', { name: 'Log In' }).click();
}

test('signing in with next=/partner opens the partner cabinet', async ({ page }) => {
  await page.goto('/en/signin?next=%2Fpartner');
  await signIn(page);
  await expect(page).toHaveURL(/\/en\/partner$/);
});

test('signing in with a hostile next opens the profile', async ({ page }) => {
  await page.goto(`/en/signin?next=${encodeURIComponent('//evil.com')}`);
  await expect(page.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/registration');
  await signIn(page);
  await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/(en\/)?profile$/);
});

test('sign-up hands next on to sign-in', async ({ page }) => {
  await page.goto('/en/registration?next=%2Fpartner');
  await expect(page.locator('main').getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/signin?next=%2Fpartner',
  );
  await page.getByPlaceholder('Enter your e-mail').fill('new@example.com');
  await page.getByPlaceholder('Create a password').fill('Password123!');
  await page.getByPlaceholder('Repeat password').fill('Password123!');
  // The policy boxes are drawn over hidden inputs: a click on the input is what a click on the box does.
  for (const box of await page.locator('main input[type="checkbox"]').all()) {
    await box.evaluate((input: HTMLInputElement) => input.click());
  }
  await page.locator('main').getByRole('button', { name: 'Sign up' }).click();
  await expect(page).toHaveURL(/\/signin\?next=%2Fpartner$/);
});
