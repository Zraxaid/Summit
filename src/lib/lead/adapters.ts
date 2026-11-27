/**
 * Production adapters for the lead handler: Supabase persistence and Resend
 * notification. Only src/app/api/lead/route.ts imports this module; tests
 * inject fakes into handleLeadRequest instead.
 */
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

import {
  consoleLeadLogger,
  type LeadDeps,
  type LeadNotifier,
  type LeadStore,
  type NotifyResult,
  type OutgoingEmail,
} from "./handler";
import { resolveNotificationRouting } from "./routing";

const DB_TIMEOUT_MS = 10_000;
const EMAIL_TIMEOUT_MS = 10_000;

type LeadEnv = Partial<
  Record<
    | "SUPABASE_URL"
    | "SUPABASE_SERVICE_ROLE_KEY"
    | "RESEND_API_KEY"
    | "LEAD_NOTIFICATION_EMAIL"
    | "LEAD_NOTIFICATION_FROM",
    string
  >
> & { readonly [key: string]: string | undefined };

function nonEmpty(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function createSupabaseLeadStore(url: string, serviceKey: string): LeadStore {
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  return {
    async insert(record) {
      const { data, error } = await supabase
        .from("leads")
        .insert(record)
        .select("id")
        .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS))
        .single();

      if (error) {
        return { ok: false, code: error.code ?? null, message: error.message || "Insert failed." };
      }

      const id = (data as { id?: unknown } | null)?.id;
      return { ok: true, id: id === undefined || id === null ? null : String(id) };
    },

    async recordEmailOutcome(id, outcome) {
      const { error } = await supabase
        .from("leads")
        .update(outcome)
        .eq("id", id)
        .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS));

      return error ? { ok: false, message: error.message || "Update failed." } : { ok: true };
    },
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export function createResendNotifier(env: LeadEnv): LeadNotifier {
  const routing = resolveNotificationRouting({
    LEAD_NOTIFICATION_FROM: env.LEAD_NOTIFICATION_FROM,
    LEAD_NOTIFICATION_EMAIL: env.LEAD_NOTIFICATION_EMAIL,
  });
  const apiKey = nonEmpty(env.RESEND_API_KEY);

  if (!apiKey) {
    return { configured: false, routing };
  }

  const resend = new Resend(apiKey);

  return {
    configured: true,
    routing,
    async send(message: OutgoingEmail): Promise<NotifyResult> {
      // The Resend SDK resolves with { data, error } instead of throwing.
      const result = await withTimeout(
        resend.emails.send({
          from: routing.from,
          to: routing.recipients,
          subject: message.subject,
          html: message.html,
          text: message.text,
          replyTo: message.replyTo,
        }),
        EMAIL_TIMEOUT_MS,
        "Resend send",
      );

      if (result.error) {
        return {
          status: "failed",
          error: result.error.message || result.error.name || "ResendError",
        };
      }
      return { status: "sent", messageId: result.data?.id ?? null };
    },
  };
}

export function createLeadDepsFromEnv(env: LeadEnv = process.env): LeadDeps {
  const url = nonEmpty(env.SUPABASE_URL);
  const key = nonEmpty(env.SUPABASE_SERVICE_ROLE_KEY);

  return {
    store: url && key ? createSupabaseLeadStore(url, key) : null,
    notifier: createResendNotifier(env),
    logger: consoleLeadLogger,
  };
}
