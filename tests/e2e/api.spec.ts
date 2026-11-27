import { expect, test } from "./fixtures";

/**
 * Exercises the real /api/lead route on the local test server. The server is
 * started by playwright.config.ts with SUPABASE_URL pointing at a closed local
 * port and no Resend key, so a valid application cannot be persisted or
 * emailed. These tests confirm the route fails honestly in that state.
 *
 * Skipped when E2E_SERVER_COMMAND overrides the server, because its
 * environment is then unknown.
 */
test.skip(Boolean(process.env.E2E_SERVER_COMMAND), "custom server environment is unknown");

const valid = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  phone: "(555) 555-0100",
  state: "Florida",
  age: "30",
  licensed: "In progress",
  commission: "Yes — that's what I want",
  commitment: "Full-time",
  motivation: "I want a career built on helping families plan ahead.",
  referredBy: "No one",
  consent: true,
  recruiter: "summit",
  utm: {},
};

test("invalid JSON returns 400 with only ok and message", async ({ request }) => {
  const response = await request.post("/api/lead", {
    headers: { "Content-Type": "application/json" },
    data: "{nope",
  });
  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(Object.keys(body).sort()).toEqual(["message", "ok"]);
  expect(body.ok).toBe(false);
});

test("missing consent returns 400", async ({ request }) => {
  const response = await request.post("/api/lead", { data: { ...valid, consent: "yes" } });
  expect(response.status()).toBe(400);
});

test("valid application without working persistence returns 503, never fake success", async ({
  request,
}) => {
  const response = await request.post("/api/lead", { data: valid });
  expect(response.status()).toBe(503);
  const body = await response.json();
  expect(body.ok).toBe(false);
  expect(Object.keys(body).sort()).toEqual(["message", "ok"]);
  expect(JSON.stringify(body)).not.toMatch(/debug|leadId|emailTo|emailFrom|emailStatus|messageId/);
  expect(response.headers()["cache-control"]).toContain("no-store");
});
