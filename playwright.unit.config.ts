import { defineConfig } from "@playwright/test";

/**
 * Deterministic unit tests (no browser, no web server, no network).
 * Uses Playwright's test runner only because it is already a dev dependency.
 *   npm run test:unit
 */
export default defineConfig({
  testDir: "./tests/unit",
  reporter: "list",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
});
