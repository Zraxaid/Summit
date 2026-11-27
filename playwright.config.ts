import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests against a local production build.
 *
 *   npm run build:webpack     # once, after source changes
 *   npm run test:e2e
 *
 * Safety:
 *  - The server is always started fresh (reuseExistingServer: false) on a
 *    dedicated port, so a dev server with real credentials is never reused.
 *  - Lead backend variables are overridden: Supabase points at a closed local
 *    port and Resend has no key, so nothing can be persisted or emailed even
 *    if a local .env file exists. Next does not override variables that are
 *    already set in the process environment.
 *  - Browser tests mock POST /api/lead and abort every non-local request
 *    (see tests/e2e/fixtures.ts).
 */
const PORT = Number(process.env.E2E_PORT ?? 3107);
const BASE_URL = `http://127.0.0.1:${PORT}`;

function inheritedEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (typeof value === "string") env[key] = value;
  }
  return env;
}

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: "list",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command:
      process.env.E2E_SERVER_COMMAND ?? `npx next start --port ${PORT} --hostname 127.0.0.1`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...inheritedEnv(),
      NODE_ENV: "production",
      SUPABASE_URL: "http://127.0.0.1:9",
      SUPABASE_SERVICE_ROLE_KEY: "e2e-not-a-real-key",
      RESEND_API_KEY: "",
      LEAD_NOTIFICATION_EMAIL: "",
      LEAD_NOTIFICATION_FROM: "E2E <e2e@invalid.example>",
    },
  },
});
