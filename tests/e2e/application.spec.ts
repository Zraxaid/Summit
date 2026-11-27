import { expect, test } from "./fixtures";

/** Short application flow (Nov 27, 2026): you → your why → we reach out. No calendar. */
test.describe("apply flow", () => {
  test("step 1 blocks empty input and focuses the first invalid field", async ({ page }) => {
    await page.goto("/apply");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Apply to\s*Summit\./);
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.getByLabel("First name")).toBeFocused();
    await expect(page.locator(".af-error")).toHaveCount(5);
  });

  test("full flow submits and confirms Summit will reach out", async ({ page }) => {
    const bodies: unknown[] = [];
    await page.route("**/api/apply", async (route) => {
      bodies.push(route.request().postDataJSON());
      await route.fulfill({ json: { ok: true, message: "Application received." } });
    });
    await page.goto("/apply");
    await page.getByLabel("First name").fill("Jordan");
    await page.getByLabel("Last name").fill("Test");
    await page.getByLabel("Email").fill("jordan@example.com");
    await page.getByLabel("Phone").fill("(305) 555-0100");
    await page.getByLabel(/Instagram or social handle/).fill("@jordantest");
    await page.getByRole("button", { name: /Continue/ }).click();
    await page.locator("label", { hasText: "Unlicensed" }).click();
    await page.getByLabel(/Why do you want to join Summit/).fill("I want to build my own book with a mentor.");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Submit application/ }).click();
    await expect(page.getByRole("heading", { name: "Application received." })).toBeVisible();
    await expect(page.getByText(/will reach out/)).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({ firstName: "Jordan", social: "@jordantest", licensed: "unlicensed", consent: true });
  });

  test("a failed send keeps the applicant on the form with a retry and contact info", async ({ page }) => {
    await page.route("**/api/apply", (route) => route.fulfill({ status: 503, json: { ok: false, message: "We couldn’t send your application. Please try again in a moment." } }));
    await page.goto("/apply");
    await page.getByLabel("First name").fill("A");
    await page.getByLabel("Last name").fill("B");
    await page.getByLabel("Email").fill("a@b.co");
    await page.getByLabel("Phone").fill("3055550100");
    await page.getByLabel(/Instagram or social handle/).fill("@ab");
    await page.getByRole("button", { name: /Continue/ }).click();
    await page.locator("label", { hasText: "Licensed" }).first().click();
    await page.getByLabel(/Why do you want to join Summit/).fill("Looking for better contracts and support.");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Submit application/ }).click();
    await expect(page.getByRole("alert")).toContainText(/try again/);
    await expect(page.getByRole("button", { name: /Submit application/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Application received." })).toHaveCount(0);
  });
});
