import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  timeout: 45_000,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3005',
    trace: 'on-first-retry',
    ...devices['iPhone 14'],
    viewport: { width: 390, height: 844 },
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run dev -- --port 3005',
        url: 'http://127.0.0.1:3005',
        reuseExistingServer: !process.env.CI,
        timeout: 90_000,
      },
});
