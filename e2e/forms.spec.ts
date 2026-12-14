import { expect, test } from './fixtures';

// The abuse page renders its form twice (desktop and mobile layout). A filled form must reach
// the server: with one shared form instance the hidden layout's empty inputs were the ones
// read, and every submit ended in "fill this field" errors.

test('a filled abuse form is sent, not rejected as empty', async ({ page }) => {
  await page.goto('/en/abuse');

  const form = page.locator('form').filter({ visible: true }).first();
  await form.locator('input[name="firstName"]').fill('Test');
  await form.locator('input[name="lastName"]').fill('Reporter');
  await form.locator('input[name="email"]').fill('reporter@example.com');
  await form.locator('input[name="organization"]').fill('Example Org');
  await form.locator('input[name="organizationRegistrationNumber"]').fill('EX-0000');
  await form.locator('select[name="country"]').selectOption('Germany');
  await form.locator('input[name="mobilePhoneNumber"]').fill('+1-555-010-0000');
  await form.locator('textarea[name="message"]').fill('A test report, long enough to pass validation.');
  await form.getByRole('button', { name: 'Submit' }).click();

  // No delivery is configured in the test environment, so the server's answer is its refusal:
  // seeing it proves the values got past validation and reached the action.
  await expect(form.getByText('Delivery is not configured')).toBeVisible();
  await expect(form.getByText('Enter first name')).toHaveCount(0);
});
