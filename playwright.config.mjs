// Playwright runs the site locally through wrangler dev (real 404 handling + local D1).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'test',
  testMatch: /.*\.spec\.mjs/,
  timeout: 60_000,
  reporter: 'list',
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  use: { baseURL: process.env.SITE_URL || 'http://localhost:8788' },
  webServer: process.env.SITE_URL
    ? undefined
    : {
        command: 'npx wrangler d1 migrations apply bolp-shelf --local && npx wrangler dev --port 8788 --local',
        url: 'http://localhost:8788/',
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
