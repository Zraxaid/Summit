import { expect, fillValidApplication, formLabels, mockLeadApi, test } from "./fixtures";

test("recruiter page prefills an editable referral and keeps slug attribution", async ({ page }) => {
  const api = await mockLeadApi(page);
  await page.goto("/jackson-richards?utm_source=ig&utm_content=bio");

  const form = page.locator("#application");
  const referredBy = form.getByLabel(formLabels.referredBy);
  await expect(referredBy).toHaveValue("Jackson Richards");

  await fillValidApplication(form, { referredBy: "Priya Example" });
  await expect(referredBy).toHaveValue("Priya Example");
  await form.getByRole("button", { name: "Submit application" }).click();
  await expect(form.getByRole("heading", { name: "Application received" })).toBeVisible();

  expect(api.bodies()[0]).toMatchObject({
    recruiter: "jackson-richards",
    referredBy: "Priya Example",
    utm: { utm_source: "ig", utm_content: "bio" },
  });
});

test("recruiter page does not show unverified placeholder content", async ({ page }) => {
  await page.goto("/jackson-richards");
  const text = await page.locator("body").innerText();
  for (const phrase of [
    "$2.4M",
    "AGENTS ON MY TEAM",
    "MARCUS LEWIS",
    "Senior Agency Builder",
    "Phoenix",
    "exclusive leads",
  ]) {
    expect(text).not.toContain(phrase);
  }
});

test("application dialog traps focus, closes on Escape and restores focus", async ({ page }) => {
  await mockLeadApi(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/louis-armitage");

  const trigger = page.getByRole("banner").getByRole("button", { name: "Apply to this team" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Apply to the team" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("First name", { exact: true })).toBeFocused();
  await expect(dialog.getByLabel(formLabels.referredBy)).toHaveValue("Louis Armitage");

  // Shift+Tab from the first field stays inside the dialog.
  await page.keyboard.press("Shift+Tab");
  const insideAfterShiftTab = await dialog.evaluate((node) => node.contains(document.activeElement));
  expect(insideAfterShiftTab).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("dialog submission is attributed to the recruiter route", async ({ page }) => {
  const api = await mockLeadApi(page);
  await page.goto("/louis-armitage");
  await page.getByRole("button", { name: "Open the quick form" }).click();
  const dialog = page.getByRole("dialog", { name: "Apply to the team" });
  await fillValidApplication(dialog);
  await dialog.getByRole("button", { name: "Submit application" }).click();
  await expect(dialog.getByRole("heading", { name: "Application received" })).toBeVisible();
  expect(api.bodies()[0]).toMatchObject({ recruiter: "louis-armitage", referredBy: "Louis Armitage" });

  await dialog.getByRole("button", { name: "Close application" }).click();
  await expect(dialog).toBeHidden();
});
