/**
 * POST /api/lead core logic, written against injected dependencies so it can
 * be unit tested with fakes (no network, no live Supabase or Resend).
 *
 * Contract:
 *  - 200 { ok: true }  only after the lead row was durably inserted.
 *  - 400 / 413         malformed, incomplete or oversized submissions.
 *  - 503 { ok: false } persistence not configured or insert failed. No email
 *                      is sent, so the applicant's retry cannot double-notify.
 *  - Notification email problems AFTER a successful insert still return 200
 *    (the application is safe) and are recorded on the row and in logs, so
 *    the applicant is never pushed into submitting a duplicate.
 *  - Responses never include lead ids, addresses or provider status.
 */
import { renderLeadEmail, type LeadEmail } from "./email";
import { leadMessages } from "./messages";
import type { NotificationRouting } from "./routing";
import { LEAD_LIMITS, parseLeadPayload, type ValidLead } from "./schema";

export type LeadRecord = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  state: string;
  age: number;
  licensed: string;
  commission: string;
  commitment: string;
  motivation: string;
  referred_by: string;
  consent: boolean;
  recruiter: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  ip_address: string | null;
  user_agent: string | null;
  referer: string | null;
};

export type EmailStatus = "sent" | "failed" | "no_api_key" | "no_recipient";

export type EmailOutcomeRecord = {
  email_status: EmailStatus;
  email_error: string | null;
  email_to: string;
  email_from: string;
};

export type StoreInsertResult =
  | { ok: true; id: string | null }
  | { ok: false; code: string | null; message: string };

export type StoreUpdateResult = { ok: true } | { ok: false; message: string };

export interface LeadStore {
  insert(record: LeadRecord): Promise<StoreInsertResult>;
  recordEmailOutcome(id: string, outcome: EmailOutcomeRecord): Promise<StoreUpdateResult>;
}

export type NotifyResult =
  | { status: "sent"; messageId: string | null }
  | { status: "failed"; error: string };

export type OutgoingEmail = LeadEmail & { replyTo: string };

export type LeadNotifier =
  | { configured: false; routing: NotificationRouting }
  | {
      configured: true;
      routing: NotificationRouting;
      send(message: OutgoingEmail): Promise<NotifyResult>;
    };

export type LogLevel = "info" | "warn" | "error";
export type LogFields = Record<string, string | number | boolean | null>;
export type LeadLogger = (level: LogLevel, event: string, fields?: LogFields) => void;

export type LeadDeps = {
  /** null when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not configured. */
  store: LeadStore | null;
  notifier: LeadNotifier;
  logger: LeadLogger;
  now?: () => Date;
};

export type LeadRequest = {
  bodyText: string;
  ip: string | null;
  userAgent: string | null;
  referer: string | null;
};

export type LeadResponseBody = { ok: boolean; message: string };
export type LeadResponse = { status: number; body: LeadResponseBody };

/** Structured, PII-free console logger used in production. */
export const consoleLeadLogger: LeadLogger = (level, event, fields = {}) => {
  const line = JSON.stringify({ scope: "lead", event, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
};

/**
 * Provider error messages are logged for diagnosis. Defensively strip
 * anything that looks like an email address or phone number and cap length.
 */
export function redactForLog(message: string, max = 300) {
  return message
    .replace(/[^\s@()<>"'=]+@[^\s@()<>"'=]+/g, "[redacted-email]")
    .replace(/\+?\d[\d\s().-]{6,}\d/g, "[redacted-number]")
    .slice(0, max);
}

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}

function truncateOrNull(value: string | null, max: number) {
  if (!value) return null;
  return value.slice(0, max);
}

export function toLeadRecord(lead: ValidLead, request: LeadRequest): LeadRecord {
  return {
    first_name: lead.firstName,
    last_name: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    state: lead.state,
    age: lead.age,
    licensed: lead.licensed,
    commission: lead.commission,
    commitment: lead.commitment,
    motivation: lead.motivation,
    referred_by: lead.referredBy,
    consent: lead.consent,
    recruiter: lead.recruiter,
    utm_source: lead.utm.utm_source ?? null,
    utm_medium: lead.utm.utm_medium ?? null,
    utm_campaign: lead.utm.utm_campaign ?? null,
    utm_term: lead.utm.utm_term ?? null,
    utm_content: lead.utm.utm_content ?? null,
    ip_address: truncateOrNull(request.ip, 64),
    user_agent: truncateOrNull(request.userAgent, 512),
    referer: truncateOrNull(request.referer, 1024),
  };
}

function respond(status: number, ok: boolean, message: string): LeadResponse {
  return { status, body: { ok, message } };
}

async function notifyOperator(
  lead: ValidLead,
  leadId: string | null,
  deps: LeadDeps,
): Promise<EmailOutcomeRecord> {
  const { notifier, logger } = deps;
  const { routing } = notifier;
  const base = { email_to: routing.to, email_from: routing.from };

  if (!notifier.configured) {
    logger("warn", "lead.notify_skipped", { leadId, reason: "no_api_key" });
    return { ...base, email_status: "no_api_key", email_error: null };
  }

  if (routing.recipients.length === 0) {
    logger("warn", "lead.notify_skipped", { leadId, reason: "no_recipient" });
    return { ...base, email_status: "no_recipient", email_error: null };
  }

  if (routing.recipientOverridden) {
    logger("info", "lead.notify_recipient_overridden", {
      leadId,
      reason: "testing_sender_owner_only",
    });
  }

  const email = renderLeadEmail(lead, leadId, (deps.now ?? (() => new Date()))());

  let result: NotifyResult;
  try {
    result = await notifier.send({ ...email, replyTo: lead.email });
  } catch (error) {
    result = { status: "failed", error: errorMessage(error, "Unknown email transport error.") };
  }

  if (result.status === "failed") {
    logger("error", "lead.notify_failed", { leadId, error: redactForLog(result.error) });
    return { ...base, email_status: "failed", email_error: result.error.slice(0, 500) };
  }

  logger("info", "lead.notify_sent", { leadId, messageId: result.messageId });
  return { ...base, email_status: "sent", email_error: null };
}

export async function handleLeadRequest(
  request: LeadRequest,
  deps: LeadDeps,
): Promise<LeadResponse> {
  const { logger } = deps;

  if (request.bodyText.length > LEAD_LIMITS.bodyMaxChars) {
    logger("warn", "lead.rejected", { reason: "too_large", size: request.bodyText.length });
    return respond(413, false, leadMessages.tooLarge);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(request.bodyText);
  } catch {
    logger("warn", "lead.rejected", { reason: "invalid_json" });
    return respond(400, false, leadMessages.invalidBody);
  }

  const parsed = parseLeadPayload(raw);

  if (!parsed.ok) {
    logger("warn", "lead.rejected", {
      reason: parsed.reason,
      fields: Object.keys(parsed.errors).join(",") || null,
    });
    return respond(400, false, parsed.reason === "not_object" ? leadMessages.invalidBody : leadMessages.incomplete);
  }

  const { lead } = parsed;

  if (parsed.recruiterReplaced) {
    logger("warn", "lead.recruiter_invalid", { replacedWith: lead.recruiter });
  }

  if (!deps.store) {
    logger("error", "lead.persist_unconfigured", { recruiter: lead.recruiter });
    return respond(503, false, leadMessages.unavailable);
  }

  let inserted: StoreInsertResult;
  try {
    inserted = await deps.store.insert(toLeadRecord(lead, request));
  } catch (error) {
    inserted = { ok: false, code: null, message: errorMessage(error, "Unknown database error.") };
  }

  if (!inserted.ok) {
    logger("error", "lead.persist_failed", {
      recruiter: lead.recruiter,
      code: inserted.code,
      error: redactForLog(inserted.message),
    });
    return respond(503, false, leadMessages.unavailable);
  }

  const leadId = inserted.id;

  logger("info", "lead.persisted", {
    leadId,
    recruiter: lead.recruiter,
    path: lead.path,
    hasUtm: Object.keys(lead.utm).length > 0,
  });

  // From here on the application is safe. Nothing below may turn this into a
  // failure response, otherwise the applicant would retry and duplicate it.
  const outcome = await notifyOperator(lead, leadId, deps);

  if (!leadId) {
    logger("warn", "lead.email_status_not_recorded", {
      reason: "missing_lead_id",
      emailStatus: outcome.email_status,
    });
  } else {
    try {
      const update = await deps.store.recordEmailOutcome(leadId, outcome);
      if (!update.ok) {
        logger("error", "lead.email_status_update_failed", {
          leadId,
          emailStatus: outcome.email_status,
          error: redactForLog(update.message),
        });
      }
    } catch (error) {
      logger("error", "lead.email_status_update_failed", {
        leadId,
        emailStatus: outcome.email_status,
        error: redactForLog(errorMessage(error, "Unknown database error.")),
      });
    }
  }

  return respond(200, true, leadMessages.success);
}
