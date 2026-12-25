import { defineConfig, devices } from '@playwright/test';

// Not 3000: other projects on this machine serve there, and the suite once tested one of them
const port = Number(process.env.E2E_PORT) || 3417;
const baseURL = `http://localhost:${port}`;

/**
 * Playwright configuration for VP Associates Nuxt 3 website
 *
 * Runs E2E tests against a preview server that Playwright starts and stops itself
 * Use: npm run build && npm run test:e2e (set E2E_PORT if the default port is taken)
 */
export default defineConfig({
  testDir: './tests-e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['list'],
  ],
  timeout: 30000, // Increase timeout for client-side rendering
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Wait for network to be mostly idle before considering page loaded
    navigationTimeout: 15000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'npm run preview',
    // `port`, unlike `url`, counts any listener as taken, whatever it answers
    port,
    env: { PORT: String(port), NITRO_PORT: String(port) },
    // Never test a server this run did not start: fail if the port is taken
    reuseExistingServer: false,
    timeout: 120000,
  },
});
