// @ts-check
import { defineConfig, devices } from '@playwright/test';

// Specs for PUBLIC pages only (no account): no global sign-in, no stored session, nothing written anywhere.
// Run: npx playwright test -c playwright.public.config.js
export default defineConfig({
  testDir: './tests/public',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:5199', trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Own port, never reused: a dev server already on 5173 may be serving a different checkout.
  // Bind IPv4 explicitly: Vite's default `localhost` listens on ::1 only, while Chromium
  // resolves localhost to 127.0.0.1 and aborts the navigation (the 2026-12-09 failure).
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 5199 --strictPort', url: 'http://127.0.0.1:5199', reuseExistingServer: false },
});
