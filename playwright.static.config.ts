import { defineConfig } from '@playwright/test';

// Checks of the code that need no server and no browser (tests/): the runner of the smoke
// tests (playwright.config.ts) without its web servers. `npm run test:static`.
export default defineConfig({
  testDir: './tests',
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
});
