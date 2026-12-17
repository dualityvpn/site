import { expect, test } from './fixtures';

// /tools/what-is-my-ip renders the address on the server, from the request's X-Forwarded-For.

test('the address is in the HTML of the page, which is not cached', async ({ request }) => {
  const response = await request.get('/en/tools/what-is-my-ip', {
    headers: { 'x-forwarded-for': '203.0.113.7, 10.0.0.1' },
  });
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('203.0.113.7');
  expect(response.headers()['cache-control']).toContain('no-store');
});

test('a header that is not an address is not shown', async ({ request }) => {
  const response = await request.get('/en/tools/what-is-my-ip', { headers: { 'x-forwarded-for': 'not-an-ip' } });
  expect(response.status()).toBe(200);
  expect(await response.text()).not.toContain('not-an-ip');
});

test('the page shows the address with a copy button and the browser details', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': '198.51.100.23' });
  await page.goto('/ru/tools/what-is-my-ip');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Мой IP-адрес');
  await expect(page.getByText('198.51.100.23')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Скопировать адрес IPv4' })).toBeVisible();
  await expect(page.getByText('Часовой пояс')).toBeVisible();
});
