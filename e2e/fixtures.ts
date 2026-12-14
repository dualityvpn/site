import { test as base, expect, type Browser, type BrowserContextOptions } from '@playwright/test';

export const test = base.extend<{ noExternalNetwork: void }>({
  noExternalNetwork: [
    async ({ context }, use) => {
      // No real network: everything that is not the local site is aborted.
      await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
      // next dev's image optimiser can stall on CI runners; serve the original files.
      await context.route('**/_next/image?**', (route) => {
        const url = new URL(route.request().url());
        return route.continue({ url: new URL(url.searchParams.get('url') ?? '/', url.origin).toString() });
      });
      await use();
    },
    { auto: true },
  ],
});

export { expect };

const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120';

/**
 * A browser context that reports Windows. navigator.platform is set too: the site reads it, and a
 * user agent override leaves it at the host's value ("MacIntel" on a Mac).
 */
export async function windowsContext(browser: Browser, options: BrowserContextOptions = {}) {
  const context = await browser.newContext({ ...options, userAgent: WINDOWS_UA });
  await context.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'Win32' }));
  return context;
}
