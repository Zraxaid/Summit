import { expect, test } from "@playwright/test";

import { parseApplication, socialLink, validateApply } from "@/lib/apply/schema";

const valid = { firstName: "Jordan", lastName: "Test", email: "Jordan@Example.com", phone: "(305) 555-0100", social: "@jordan", licensed: "licensed", reason: "I want a mentor and my own book.", consent: true };

test.describe("apply schema", () => {
  test("accepts a complete application and normalizes email", () => {
    const r = parseApplication(valid);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.email).toBe("jordan@example.com");
  });
  test("rejects missing fields, bad phone and no consent", () => {
    const r = parseApplication({ ...valid, phone: "123", consent: false, licensed: "maybe", social: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["consent", "licensed", "phone", "social"]);
  });
  test("requires a real reason", () => {
    expect(validateApply({ ...valid, licensed: "licensed", reason: "money" }).reason).toBeTruthy();
  });
  test("turns handles into Instagram links", () => {
    expect(socialLink("@summitimpactgroup")).toBe("https://www.instagram.com/summitimpactgroup/");
    expect(socialLink("https://tiktok.com/@x")).toBe("https://tiktok.com/@x");
    expect(socialLink("my handle on fb")).toBeNull();
  });
});
