import { defineConfig, devices } from '@playwright/test';
import { EXAMPLE_ENV } from './e2e/env';

const PORT = 3937;
const PRODUCTION_PORT = 3938;
const MOCK_API_PORT = 4010; // e2e/mock-api.mjs

const SERVER_ENV = {
  ...EXAMPLE_ENV,
  API_BASE_URL: `http://127.0.0.1:${MOCK_API_PORT}/v1`,
};

// The production build runs without the Windows download and without the DNS leak test service,
// so that both cases are tested: with them on next dev (e2e/config.spec.ts), without them here
// (e2e/production.spec.ts).
const WITHOUT_IN_PRODUCTION: readonly string[] = ['NEXT_PUBLIC_WINDOWS_ZIP_URL', 'NEXT_PUBLIC_DNS_LEAK_API_URL'];
const PRODUCTION_ENV = Object.fromEntries(
  Object.entries(SERVER_ENV).filter(([name]) => !WITHOUT_IN_PRODUCTION.includes(name)),
);

// e2e/production.spec.ts runs against a production build, every other spec against next dev.
const PRODUCTION_SPEC = /production\.spec\.ts$/;

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: PRODUCTION_SPEC,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORT}` },
    },
    {
      name: 'production',
      testMatch: PRODUCTION_SPEC,
      use: { baseURL: `http://localhost:${PRODUCTION_PORT}` },
    },
  ],
  webServer: [
    {
      command: 'node e2e/mock-api.mjs',
      port: MOCK_API_PORT,
      reuseExistingServer: false,
    },
    {
      // Built before next dev starts (next dev keeps its own files in .next/dev). In CI the
      // landing pages get test texts (e2e/landing-texts.mjs), so that a hub and a page of every
      // kind are rendered.
      command: `sh deps/fetch.sh && node e2e/landing-texts.mjs && node e2e/partner-kit.mjs && npx next build && npx next start -p ${PRODUCTION_PORT}`,
      port: PRODUCTION_PORT,
      timeout: 600_000,
      reuseExistingServer: false,
      env: PRODUCTION_ENV,
    },
    {
      // fetch.sh first: the icons are not in the repository (real files or stand-ins). In CI the cabinet
      // gets a test kit (e2e/partner-kit.mjs).
      command: `sh deps/fetch.sh && node e2e/partner-kit.mjs && npx next dev --turbopack -p ${PORT}`,
      port: PORT,
      timeout: 180_000,
      reuseExistingServer: false,
      env: {
        ...SERVER_ENV,
        NEXT_PUBLIC_TELEGRAM_DEV_MOCK: '1',
      },
    },
  ],
});
