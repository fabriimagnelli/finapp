import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  timeout: 45_000,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3005',
    trace: 'on-first-retry',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    ...(process.env.CI ? {} : { channel: 'msedge' as const }),
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run start -- --port 3005',
        url: 'http://127.0.0.1:3005',
        reuseExistingServer: false,
        timeout: 90_000,
        env: {
          ENABLE_TEST_AUTH: '1',
          ALLOWED_USER_EMAIL: 'lionelmagnelli@gmail.com',
        },
      },
});
