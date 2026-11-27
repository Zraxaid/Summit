import { test as base, expect, type Locator, type Page, type Request } from "@playwright/test";

/**
 * Every browser test runs with a network firewall: requests to anything other
 * than the local test server are aborted. Tests that submit the form must
 * also call mockLeadApi() so /api/lead never reaches the server route.
 */
export const test = base.extend<{ firewall: void }>({
  firewall: [
    // The fixture callback is named `provide` (not `use`) so the React hooks
    // lint rule does not mistake it for React's use() hook.
    async ({ page }, provide) => {
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === "127.0.0.1" || url.hostname === "localhost") {
          return route.continue();
        }
        return route.abort();
      });
      await provide();
    },
    { auto: true },
  ],
});

export { expect };

export type LeadApiMock = {
  requests: Request[];
  bodies: () => Array<Record<string, unknown>>;
};

export async function mockLeadApi(
  page: Page,
  response:
    | { status: number; body: unknown }
    | "abort" = { status: 200, body: { ok: true, message: "Mock: application saved." } },
): Promise<LeadApiMock> {
  const requests: Request[] = [];
  await page.route("**/api/lead", async (route) => {
    requests.push(route.request());
    if (response === "abort") return route.abort("failed");
    return route.fulfill({
      status: response.status,
      contentType: "application/json",
      body: JSON.stringify(response.body),
    });
  });
  return {
    requests,
    bodies: () => requests.map((request) => request.postDataJSON() as Record<string, unknown>),
  };
}

export const formLabels = {
  licensing: "Are you licensed to sell life insurance?",
  commission: /This role is 1099 and commission-based/,
  commitment: "How much time can you commit?",
  referredBy: "Who referred you?",
  motivation: "Why are you looking to make a change right now?",
};

/** Fills every required field with valid data inside the given scope. */
export async function fillValidApplication(
  scope: Page | Locator,
  options: { referredBy?: string } = {},
) {
  await scope.getByLabel("First name", { exact: true }).fill("Ada");
  await scope.getByLabel("Last name", { exact: true }).fill("Lovelace");
  await scope.getByLabel("Email", { exact: true }).fill("ada@example.com");
  await scope.getByLabel("Phone", { exact: true }).fill("(555) 555-0100");
  await scope.getByLabel("State", { exact: true }).selectOption("Florida");
  await scope.getByLabel("Age", { exact: true }).fill("30");
  await scope.getByLabel(formLabels.licensing).selectOption({ label: "Yes, I have an active license" });
  await scope.getByLabel(formLabels.commission).selectOption({ label: "Yes, that is what I want" });
  await scope.getByLabel(formLabels.commitment).selectOption({ label: "Full-time" });
  if (options.referredBy !== undefined) {
    await scope.getByLabel(formLabels.referredBy).fill(options.referredBy);
  }
  await scope
    .getByLabel(formLabels.motivation)
    .fill("I want a career built on helping families plan ahead.");
  await scope.getByRole("checkbox", { name: /I accept the Terms of Use/ }).check();
}
