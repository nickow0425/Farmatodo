import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }], ['./reporters/summary-reporter.ts']],
  use: {
    baseURL: 'https://wordcounter.net',
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: '**/word-counter*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'unitarios',
      testMatch: '**/word-frequency/**/*.spec.ts',
    },
  ],
});
