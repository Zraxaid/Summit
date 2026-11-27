/**
 * Deterministic tests for POST /api/lead core logic.
 * Supabase and Resend are replaced by in-memory fakes; nothing touches the
 * network. Run with: npm run test:unit
 */
import { expect, test } from "@playwright/test";

import {
  handleLeadRequest,
  type EmailOutcomeRecord,
  type LeadDeps,
  type LeadNotifier,
  type LeadRecord,
  type LeadStore,
  type LogFields,
  type LogLevel,
  type NotifyResult,
  type OutgoingEmail,
  type StoreInsertResult,
  type StoreUpdateResult,
} from "@/lib/lead/handler";
import { leadMessages } from "@/lib/lead/messages";
import { resolveNotificationRouting } from "@/lib/lead/routing";

type LogEntry = { level: LogLevel; event: string; fields: LogFields };

const PII = ["ada@example.com", "Lovelace", "5550100", "helping families"];

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    firstName: "  Ada ",
    lastName: "Lovelace",
    email: "ada@example.com",
    phone: "(555) 555-0100",
    state: "Florida",
    age: "30",
    licensed: "Yes — active license",
    commission: "Open to it — want to learn more",
    commitment: "Part-time (10–20 hrs/week)",
    motivation: "I want a career built on helping families plan ahead.",
    referredBy: "Jackson Richards",
    consent: true,
    recruiter: "jackson-richards",
    utm: {
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: "fall",
      utm_term: "agents",
      utm_content: "story",
      unexpected: "dropped",
    },
    ...overrides,
  };
}

function setup(options: {
  store?: "none" | "ok";
  insert?: StoreInsertResult | (() => Promise<StoreInsertResult>);
  update?: StoreUpdateResult | (() => Promise<StoreUpdateResult>);
  notifier?: "unconfigured" | "ok" | "fail" | "throw" | "no-recipient";
} = {}) {
  const logs: LogEntry[] = [];
  const inserts: LeadRecord[] = [];
  const updates: Array<{ id: string; outcome: EmailOutcomeRecord }> = [];
  const sent: OutgoingEmail[] = [];

  const store: LeadStore = {
    async insert(record) {
      inserts.push(record);
      const result = options.insert ?? { ok: true, id: "lead-123" };
      return typeof result === "function" ? result() : result;
    },
    async recordEmailOutcome(id, outcome) {
      updates.push({ id, outcome });
      const result = options.update ?? { ok: true };
      return typeof result === "function" ? result() : result;
    },
  };

  const routing = resolveNotificationRouting({
    LEAD_NOTIFICATION_FROM: "Summit Leads <leads@verified.example>",
    LEAD_NOTIFICATION_EMAIL: options.notifier === "no-recipient" ? " , " : "ops@verified.example",
  });

  const mode = options.notifier ?? "ok";
  const notifier: LeadNotifier =
    mode === "unconfigured"
      ? { configured: false, routing }
      : {
          configured: true,
          routing,
          async send(message): Promise<NotifyResult> {
            sent.push(message);
            if (mode === "throw") throw new Error("socket hang up");
            if (mode === "fail") return { status: "failed", error: "Resend rejected the request" };
            return { status: "sent", messageId: "msg-1" };
          },
        };

  const deps: LeadDeps = {
    store: options.store === "none" ? null : store,
    notifier,
    logger: (level, event, fields = {}) => logs.push({ level, event, fields }),
    now: () => new Date("2026-11-16T12:00:00.000Z"),
  };

  return { deps, logs, inserts, updates, sent };
}

function request(body: unknown, raw?: string) {
  return {
    bodyText: raw ?? JSON.stringify(body),
    ip: "203.0.113.5",
    userAgent: "test-agent",
    referer: "https://www.summitimpactgroup.co/apply",
  };
}

function expectNoPii(logs: LogEntry[]) {
  const serialized = JSON.stringify(logs);
  for (const value of PII) expect(serialized).not.toContain(value);
}

test.describe("request validation", () => {
  test("rejects invalid JSON with 400 and does not persist", async () => {
    const ctx = setup();
    const result = await handleLeadRequest(request(null, "{not json"), ctx.deps);
    expect(result).toEqual({ status: 400, body: { ok: false, message: leadMessages.invalidBody } });
    expect(ctx.inserts).toHaveLength(0);
    expect(ctx.sent).toHaveLength(0);
  });

  for (const body of [null, [], "string", 42]) {
    test(`rejects non-object JSON body ${JSON.stringify(body)}`, async () => {
      const ctx = setup();
      const result = await handleLeadRequest(request(body), ctx.deps);
      expect(result.status).toBe(400);
      expect(result.body.ok).toBe(false);
      expect(ctx.inserts).toHaveLength(0);
    });
  }

  test("rejects oversized bodies with 413", async () => {
    const ctx = setup();
    const result = await handleLeadRequest(request(null, "x".repeat(20_001)), ctx.deps);
    expect(result.status).toBe(413);
    expect(ctx.inserts).toHaveLength(0);
  });

  const invalidCases: Array<[string, Record<string, unknown>]> = [
    ["missing consent", { consent: undefined }],
    ["consent false", { consent: false }],
    ["consent as string", { consent: "true" }],
    ["consent as 1", { consent: 1 }],
    ["whitespace first name", { firstName: "   " }],
    ["object first name", { firstName: { toString: "Ada" } }],
    ["array last name", { lastName: ["Lovelace"] }],
    ["bad email", { email: "ada@" }],
    ["short phone", { phone: "12345" }],
    ["phone with letters", { phone: "555-CALL-NOW" }],
    ["unknown state", { state: "Narnia" }],
    ["underage", { age: "17" }],
    ["fractional age", { age: 30.5 }],
    ["age text", { age: "thirty" }],
    ["unknown licensing option", { licensed: "Maybe" }],
    ["display label instead of stored value", { licensed: "Yes, I have an active license" }],
    ["short motivation", { motivation: "money" }],
    ["very long motivation", { motivation: "a".repeat(2001) }],
    ["one-letter referredBy", { referredBy: "J" }],
    ["control characters in name", { firstName: "Ada\u0000" }],
  ];

  for (const [name, overrides] of invalidCases) {
    test(`rejects ${name}`, async () => {
      const ctx = setup();
      const result = await handleLeadRequest(request(validPayload(overrides)), ctx.deps);
      expect(result).toEqual({ status: 400, body: { ok: false, message: leadMessages.incomplete } });
      expect(ctx.inserts).toHaveLength(0);
      expect(ctx.sent).toHaveLength(0);
      expectNoPii(ctx.logs);
    });
  }

  test("accepts numeric age and the legacy-compatible option values", async () => {
    const ctx = setup();
    const result = await handleLeadRequest(request(validPayload({ age: 42 })), ctx.deps);
    expect(result.status).toBe(200);
    expect(ctx.inserts[0].age).toBe(42);
    expect(ctx.inserts[0].licensed).toBe("Yes — active license");
    expect(ctx.inserts[0].commitment).toBe("Part-time (10–20 hrs/week)");
  });
});

test.describe("persistence", () => {
  test("returns 503 and sends no email when the database is not configured", async () => {
    const ctx = setup({ store: "none" });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result).toEqual({ status: 503, body: { ok: false, message: leadMessages.unavailable } });
    expect(ctx.sent).toHaveLength(0);
    expect(ctx.logs.map((entry) => entry.event)).toContain("lead.persist_unconfigured");
    expectNoPii(ctx.logs);
  });

  test("returns 503 and sends no email when the insert fails", async () => {
    const ctx = setup({
      insert: {
        ok: false,
        code: "23505",
        message: 'duplicate key value; Key (email)=(ada@example.com) phone 555-555-0100',
      },
    });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result).toEqual({ status: 503, body: { ok: false, message: leadMessages.unavailable } });
    expect(ctx.sent).toHaveLength(0);
    expect(ctx.updates).toHaveLength(0);
    const failure = ctx.logs.find((entry) => entry.event === "lead.persist_failed");
    expect(failure?.level).toBe("error");
    expect(failure?.fields.code).toBe("23505");
    expectNoPii(ctx.logs);
  });

  test("returns 503 when the store throws (timeouts, network)", async () => {
    const ctx = setup({
      insert: async () => {
        throw new Error("The operation was aborted due to timeout");
      },
    });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(503);
    expect(result.body.ok).toBe(false);
    expect(ctx.sent).toHaveLength(0);
  });

  test("maps the payload to the existing leads columns, preserving recruiter and UTM", async () => {
    const ctx = setup();
    await handleLeadRequest(request(validPayload({ path: "licensed-agent" })), ctx.deps);
    expect(ctx.inserts).toHaveLength(1);
    expect(ctx.inserts[0]).toEqual({
      first_name: "Ada",
      last_name: "Lovelace",
      email: "ada@example.com",
      phone: "(555) 555-0100",
      state: "Florida",
      age: 30,
      licensed: "Yes — active license",
      commission: "Open to it — want to learn more",
      commitment: "Part-time (10–20 hrs/week)",
      motivation: "I want a career built on helping families plan ahead.",
      referred_by: "Jackson Richards",
      consent: true,
      recruiter: "jackson-richards",
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: "fall",
      utm_term: "agents",
      utm_content: "story",
      ip_address: "203.0.113.5",
      user_agent: "test-agent",
      referer: "https://www.summitimpactgroup.co/apply",
    });
    // The optional client-side path has no database column.
    expect(Object.keys(ctx.inserts[0])).not.toContain("path");
  });

  test("defaults recruiter to summit and drops invalid UTM shapes", async () => {
    const ctx = setup();
    await handleLeadRequest(
      request(validPayload({ recruiter: undefined, utm: ["utm_source=x"] })),
      ctx.deps,
    );
    expect(ctx.inserts[0].recruiter).toBe("summit");
    expect(ctx.inserts[0].utm_source).toBeNull();
  });

  test("replaces a malformed recruiter slug with summit and logs it", async () => {
    const ctx = setup();
    await handleLeadRequest(request(validPayload({ recruiter: "<script>" })), ctx.deps);
    expect(ctx.inserts[0].recruiter).toBe("summit");
    expect(ctx.logs.map((entry) => entry.event)).toContain("lead.recruiter_invalid");
  });

  test("truncates very long UTM values", async () => {
    const ctx = setup();
    await handleLeadRequest(
      request(validPayload({ utm: { utm_source: "s".repeat(500) } })),
      ctx.deps,
    );
    expect(ctx.inserts[0].utm_source).toHaveLength(200);
  });
});

test.describe("notification after durable save", () => {
  test("success: 200 with only ok and message, email sent and recorded", async () => {
    const ctx = setup();
    const result = await handleLeadRequest(request(validPayload({ path: "team-builder" })), ctx.deps);
    expect(result.status).toBe(200);
    expect(result.body).toEqual({ ok: true, message: leadMessages.success });
    expect(Object.keys(result.body).sort()).toEqual(["message", "ok"]);
    expect(JSON.stringify(result.body)).not.toMatch(/lead-123|debug|emailTo|emailFrom|messageId/);

    expect(ctx.sent).toHaveLength(1);
    expect(ctx.sent[0].replyTo).toBe("ada@example.com");
    expect(ctx.sent[0].subject).toBe("New Summit lead for jackson-richards: Ada Lovelace");
    expect(ctx.sent[0].text).toContain("Selected path: Team builder or leader");
    expect(ctx.sent[0].text).toContain("utm_source=instagram");
    expect(ctx.sent[0].text).toContain("Lead id lead-123");

    expect(ctx.updates).toEqual([
      {
        id: "lead-123",
        outcome: {
          email_status: "sent",
          email_error: null,
          email_to: "ops@verified.example",
          email_from: "Summit Leads <leads@verified.example>",
        },
      },
    ]);
    expectNoPii(ctx.logs);
  });

  test("escapes applicant input in the HTML email", async () => {
    const ctx = setup();
    await handleLeadRequest(
      request(validPayload({ motivation: "<img src=x onerror=alert(1)> I want to help." })),
      ctx.deps,
    );
    expect(ctx.sent[0].html).not.toContain("<img src=x");
    expect(ctx.sent[0].html).toContain("&lt;img src=x");
  });

  test("email failure after save still returns 200 once and records the failure", async () => {
    const ctx = setup({ notifier: "fail" });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result).toEqual({ status: 200, body: { ok: true, message: leadMessages.success } });
    expect(ctx.inserts).toHaveLength(1);
    expect(ctx.updates[0].outcome.email_status).toBe("failed");
    expect(ctx.updates[0].outcome.email_error).toBe("Resend rejected the request");
    const failure = ctx.logs.find((entry) => entry.event === "lead.notify_failed");
    expect(failure?.level).toBe("error");
    expect(failure?.fields.leadId).toBe("lead-123");
  });

  test("email transport throwing after save is handled the same way", async () => {
    const ctx = setup({ notifier: "throw" });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(200);
    expect(ctx.updates[0].outcome.email_status).toBe("failed");
    expect(ctx.updates[0].outcome.email_error).toBe("socket hang up");
  });

  test("missing Resend key: lead saved, row marked no_api_key, 200", async () => {
    const ctx = setup({ notifier: "unconfigured" });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(200);
    expect(ctx.sent).toHaveLength(0);
    expect(ctx.updates[0].outcome.email_status).toBe("no_api_key");
  });

  test("empty recipient list: lead saved, row marked no_recipient", async () => {
    const ctx = setup({ notifier: "no-recipient" });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(200);
    expect(ctx.sent).toHaveLength(0);
    expect(ctx.updates[0].outcome.email_status).toBe("no_recipient");
  });

  test("email-status update failure is logged but does not fail the request", async () => {
    const ctx = setup({ update: { ok: false, message: "permission denied for table leads" } });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(200);
    const entry = ctx.logs.find((log) => log.event === "lead.email_status_update_failed");
    expect(entry?.level).toBe("error");
    expect(entry?.fields.emailStatus).toBe("sent");
  });

  test("email-status update throwing is logged but does not fail the request", async () => {
    const ctx = setup({
      update: async () => {
        throw new Error("network down");
      },
    });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(200);
    expect(ctx.logs.map((log) => log.event)).toContain("lead.email_status_update_failed");
  });

  test("insert without a returned id still succeeds and skips the status update", async () => {
    const ctx = setup({ insert: { ok: true, id: null } });
    const result = await handleLeadRequest(request(validPayload()), ctx.deps);
    expect(result.status).toBe(200);
    expect(ctx.updates).toHaveLength(0);
    expect(ctx.logs.map((log) => log.event)).toContain("lead.email_status_not_recorded");
  });
});
