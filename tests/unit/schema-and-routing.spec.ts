import { expect, test } from "@playwright/test";

import { redactForLog } from "@/lib/lead/handler";
import { RESEND_ACCOUNT_OWNER, resolveNotificationRouting } from "@/lib/lead/routing";
import {
  firstInvalidField,
  normalizePath,
  normalizeUtm,
  validateLeadForm,
  type LeadFormValues,
} from "@/lib/lead/schema";

const valid: LeadFormValues = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  phone: "555-555-0100",
  state: "Texas",
  age: "30",
  licensed: "In progress",
  commission: "Yes — that's what I want",
  commitment: "Full-time",
  motivation: "I want a career built on helping families.",
  referredBy: "No one",
  consent: true,
};

test.describe("browser form validation", () => {
  test("valid form has no errors", () => {
    expect(validateLeadForm(valid)).toEqual({});
  });

  test("whitespace-only values are treated as missing", () => {
    const errors = validateLeadForm({ ...valid, firstName: "   ", motivation: "          " });
    expect(errors.firstName).toBe("First name is required.");
    expect(errors.motivation).toBeTruthy();
  });

  test("first invalid field follows visual order", () => {
    const errors = validateLeadForm({ ...valid, email: "", consent: false, firstName: "" });
    expect(firstInvalidField(errors)).toBe("firstName");
  });

  test("consent must be checked", () => {
    expect(validateLeadForm({ ...valid, consent: false }).consent).toBeTruthy();
  });
});

test.describe("normalizers", () => {
  test("normalizeUtm keeps only known string keys", () => {
    expect(
      normalizeUtm({ utm_source: " ig ", utm_medium: 5, other: "x", utm_campaign: "" }),
    ).toEqual({ utm_source: "ig" });
    expect(normalizeUtm(null)).toEqual({});
    expect(normalizeUtm("utm_source=x")).toEqual({});
  });

  test("normalizePath accepts only known paths", () => {
    expect(normalizePath("team-builder")).toBe("team-builder");
    expect(normalizePath("ceo")).toBeNull();
    expect(normalizePath(undefined)).toBeNull();
  });

  test("redactForLog removes emails and phone numbers", () => {
    const redacted = redactForLog("Key (email)=(ada@example.com) phone (555) 555-0100");
    expect(redacted).not.toContain("ada@example.com");
    expect(redacted).not.toContain("555-0100");
  });
});

test.describe("notification routing (preserved behavior)", () => {
  test("defaults to the Resend testing sender and the account owner", () => {
    const routing = resolveNotificationRouting({});
    expect(routing.from).toBe("Summit Leads <onboarding@resend.dev>");
    expect(routing.recipients).toEqual([RESEND_ACCOUNT_OWNER]);
    expect(routing.recipientOverridden).toBe(false);
  });

  test("testing sender forces the owner even if another recipient is configured, and flags it", () => {
    const routing = resolveNotificationRouting({ LEAD_NOTIFICATION_EMAIL: "someone@example.com" });
    expect(routing.to).toBe(RESEND_ACCOUNT_OWNER);
    expect(routing.recipientOverridden).toBe(true);
  });

  test("verified sender honors the configured recipient list", () => {
    const routing = resolveNotificationRouting({
      LEAD_NOTIFICATION_FROM: "Summit <leads@verified.example>",
      LEAD_NOTIFICATION_EMAIL: "a@example.com, b@example.com",
    });
    expect(routing.recipients).toEqual(["a@example.com", "b@example.com"]);
    expect(routing.recipientOverridden).toBe(false);
  });
});
