import {devices, PlaywrightTestConfig} from '@playwright/test';
import path from "path";

const config: PlaywrightTestConfig = {
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
  ],

  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'api',
      testDir: path.resolve(__dirname, 'tests/api'),
      testMatch: [/.\/tests\/api\/.*\.spec\.(ts|js)/],
      use: {
        baseURL: 'https://dummyjson.com',
        extraHTTPHeaders: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    },
    {
      name: 'ui',
      testDir: path.resolve(__dirname, 'tests/ui'),
      testMatch: [/.\/tests\/ui\/.*\.spec\.(ts|js)/],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.BASE_URL ?? 'https://starpets.gg',
        viewport: { width: 1280, height: 720 },
      },
    },
  ],
};

export default config;