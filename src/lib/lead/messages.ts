import { siteConfig } from "@/lib/site-config";

/**
 * Browser-facing messages returned by POST /api/lead as { ok, message }.
 * Keep these plain and honest: success is only ever reported after the
 * application has been durably saved.
 */
export const leadMessages = {
  success:
    "Thank you. Your application was received. A member of the Summit team will review it and contact you about next steps.",
  invalidBody: "We could not read that request. Please refresh the page and try again.",
  incomplete: "Please complete all required fields and try again.",
  tooLarge: "That submission is too long. Please shorten your answers and try again.",
  unavailable: `We could not save your application right now, so it was not submitted. Please try again in a few minutes. If it keeps happening, email ${siteConfig.contactEmail}.`,
  networkError:
    "We could not reach the application service, so your application was not submitted. Check your connection and try again.",
} as const;
