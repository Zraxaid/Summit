/**
 * Operator notification routing for new leads.
 *
 * This preserves the routing that shipped in commit 0b269c7 exactly:
 *  - sender defaults to Resend's shared testing address;
 *  - while sending from @resend.dev, Resend only delivers to the account
 *    owner, so the recipient is forced to that owner address;
 *  - once LEAD_NOTIFICATION_FROM points at a verified domain,
 *    LEAD_NOTIFICATION_EMAIL is honored as-is (comma-separated allowed).
 *
 * The only behavioral addition is that the override is reported (as a flag,
 * no addresses) so it is no longer silent in operational logs.
 */

export const RESEND_ACCOUNT_OWNER = "protegionlife@gmail.com";
export const DEFAULT_NOTIFY_FROM = "Summit Leads <onboarding@resend.dev>";

export type NotificationRouting = {
  from: string;
  /** Raw recipient string written to the lead row's email_to column. */
  to: string;
  recipients: string[];
  usingTestingSender: boolean;
  /** True when a configured LEAD_NOTIFICATION_EMAIL was overridden. */
  recipientOverridden: boolean;
};

type RoutingEnv = {
  LEAD_NOTIFICATION_FROM?: string;
  LEAD_NOTIFICATION_EMAIL?: string;
};

export function resolveNotificationRouting(env: RoutingEnv): NotificationRouting {
  const from = env.LEAD_NOTIFICATION_FROM ?? DEFAULT_NOTIFY_FROM;
  const usingTestingSender = /@resend\.dev/i.test(from);
  const configuredTo = env.LEAD_NOTIFICATION_EMAIL;
  const to = usingTestingSender ? RESEND_ACCOUNT_OWNER : configuredTo ?? RESEND_ACCOUNT_OWNER;

  const recipients = to
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);

  return {
    from,
    to,
    recipients,
    usingTestingSender,
    recipientOverridden:
      usingTestingSender &&
      configuredTo !== undefined &&
      configuredTo.trim().toLowerCase() !== RESEND_ACCOUNT_OWNER,
  };
}
