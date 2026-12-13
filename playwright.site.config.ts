import { defineConfig, devices } from "@playwright/test";

// Runs against the real production build (dist/) on its own port so it audits
// the exact site that ships to GitHub Pages (not fixture content).
const PORT = 4323;

export default defineConfig({
  testDir: "./tests",
  testMatch: /site\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
