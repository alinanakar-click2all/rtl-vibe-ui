import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.mjs',
  forbidOnly: !!process.env.CI,
  fullyParallel: false,
  workers: 1,
  timeout: 15_000,
  expect: { timeout: 5_000 },
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: process.env.CI ? undefined : 'chrome' } },
    ...['firefox', 'webkit'].map(browserName => ({
      name: browserName, testMatch: ['**/accessibility.spec.mjs','**/motion-lab.spec.mjs','**/responsive-lab.spec.mjs','**/dashboard-lab.spec.mjs','**/forms-lab.spec.mjs','**/navigation-lab.spec.mjs'], use: { browserName }
    }))
  ],
  use: {
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1440, height: 900 },
    locale: 'fa-IR',
  },
});
