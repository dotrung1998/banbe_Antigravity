// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* tests/unit/*.test.mjs are node:test files (npm run test:unit). Playwright's
     default testMatch picks up *.test.mjs too, so without this every worker
     imported and ran the unit suite as a side effect of collecting specs. */
  /* tests/public/** has its own signed-out config (playwright.public.config.js) and its own
     port. Without the `public` entry below every public spec ran twice: once here with the
     shared signed-in session, once there without it. One spec, one runner. */
  testIgnore: ['**/unit/**', '**/public/**'],
  /* Signs in a persistent shared test account once and saves the session
     as storageState (tests/.auth/user.json) — Task 1 (mandatory login,
     2026-09-18) means every screen requires a session now, which most of
     this suite never accounted for (they used a signed-out Home as a
     convenient starting point for unrelated things). See
     tests/global-setup.js for the trade-off this discloses (the suite now
     needs SUPABASE_SERVICE_ROLE_KEY resolvable). tests/e2e/*.spec.js's own
     real-backend tests create their own fresh accounts instead and don't
     rely on this shared one. */
  globalSetup: './tests/global-setup.js',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry once on CI. Two retries tripled the cost of every real failure and,
     with one worker, pushed the run past the 60-minute job limit. */
  retries: process.env.CI ? 1 : 0,
  /* CI runners have 4 vCPUs; the Vite dev server shares them, so 2 workers. */
  workers: process.env.CI ? 2 : undefined,
  /* CI runs sharded (.github/workflows/playwright.yml): each shard writes a
     blob report and a final job merges them into one HTML report. */
  reporter: process.env.CI ? [['blob'], ['dot']] : 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'http://127.0.0.1:5173',
    /* The shared signed-in session global-setup.js produces — empty/absent
       (rather than an error) if global-setup skipped for lack of a service
       role key, which just means every test runs signed out as before. */
    storageState: './playwright/.auth/user.json',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    // Bind IPv4 explicitly: Vite's default `localhost` listens on ::1 only, while
    // Chromium resolves localhost to 127.0.0.1 and aborts the navigation.
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
  },
});

