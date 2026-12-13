import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4321;

/**
 * E2E configuration (docs/06-test-plan.md §2). The suite runs against a
 * production build served by `astro preview`, so the assertions see exactly
 * what GitHub Pages publishes.
 */
export default defineConfig({
  testDir: '.',
  // The staging-mode spec runs with its own config (playwright.staging.config.ts)
  // because it needs a build with PUBLIC_STAGING=true (MF-08).
  testIgnore: /staging\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT}`,
    cwd: repoRoot,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
