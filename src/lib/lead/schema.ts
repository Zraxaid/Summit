/**
 * Lead application schema shared by the browser form and POST /api/lead.
 *
 * This module must stay free of React, Next and network SDK imports so it can
 * run in the browser, on the server and in the deterministic unit tests.
 *
 * Stored option VALUES are kept byte-for-byte identical to the values the
 * live form has always submitted (some contain em dashes) so existing rows,
 * filters and downstream tools keep matching. Visible LABELS are separate and
 * follow the public copy rules.
 */

export const LEAD_LIMITS = {
  nameMax: 80,
  emailMax: 254,
  phoneMaxChars: 32,
  phoneMinDigits: 7,
  phoneMaxDigits: 15,
  ageMin: 18,
  ageMax: 99,
  referredByMin: 2,
  referredByMax: 120,
  motivationMin: 10,
  motivationMax: 2000,
  utmMax: 200,
  /** Hard cap on the raw request body, in characters. */
  bodyMaxChars: 20_000,
} as const;

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
  "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
] as const;

export type SelectOption = { value: string; label: string };

/** Licensing status. Values are the historical stored strings. */
export const LICENSING_OPTIONS: readonly SelectOption[] = [
  { value: "Yes — active license", label: "Yes, I have an active license" },
  { value: "In progress", label: "In progress" },
  { value: "Not yet — but willing to get licensed", label: "Not yet, but willing to get licensed" },
  { value: "No, and not planning to", label: "No, and not planning to" },
];

/** Comfort with 1099 commission-based income. */
export const COMMISSION_OPTIONS: readonly SelectOption[] = [
  { value: "Yes — that's what I want", label: "Yes, that is what I want" },
  { value: "Open to it — want to learn more", label: "Open to it, I want to learn more" },
  { value: "I'm looking for a salaried job", label: "I am looking for a salaried job" },
];

export const COMMITMENT_OPTIONS: readonly SelectOption[] = [
  { value: "Full-time", label: "Full-time" },
  { value: "Part-time (10–20 hrs/week)", label: "Part-time, about 10 to 20 hours a week" },
  { value: "Just exploring", label: "Just exploring" },
];

/**
 * Optional, client-side audience path. There is no database column for it;
 * the server validates it and includes it in the operator notification email
 * only. See docs/proposals/optional-lead-path-column.md.
 */
export const LEAD_PATHS = [
  { value: "new-to-insurance", label: "New to insurance" },
  { value: "licensed-agent", label: "Licensed agent" },
  { value: "team-builder", label: "Team builder or leader" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export type LeadPath = (typeof LEAD_PATHS)[number]["value"];

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

export const DEFAULT_RECRUITER = "summit";

/** Form fields in visual (DOM) order. Used to focus the first invalid field. */
export const LEAD_FIELD_ORDER = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "state",
  "age",
  "licensed",
  "commission",
  "commitment",
  "referredBy",
  "motivation",
  "consent",
] as const;

export type LeadField = (typeof LEAD_FIELD_ORDER)[number];
export type LeadFieldErrors = Partial<Record<LeadField, string>>;

/** Raw values as the browser form holds them. */
export type LeadFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string;
  age: string;
  licensed: string;
  commission: string;
  commitment: string;
  motivation: string;
  referredBy: string;
  consent: boolean;
};

/** A fully validated, normalized application. */
export type ValidLead = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string;
  age: number;
  licensed: string;
  commission: string;
  commitment: string;
  motivation: string;
  referredBy: string;
  consent: true;
  recruiter: string;
  utm: UtmParams;
  path: LeadPath | null;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS = /^[0-9+().\-\s]+$/;
const RECRUITER_SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;
/**
 * Control characters are never valid in single-line fields. Multi-line text
 * allows tab (9), newline (10) and carriage return (13) only.
 */
function hasControlChars(value: string, allowLineBreaks = false) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (allowLineBreaks && (code === 9 || code === 10 || code === 13)) continue;
    if (code < 32 || code === 127) return true;
  }
  return false;
}

function stripControlChars(value: string) {
  let result = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code >= 32 && code !== 127) result += char;
  }
  return result;
}

const SINGLE_LINE_CONTROL = { test: (value: string) => hasControlChars(value) };
const MULTI_LINE_CONTROL = { test: (value: string) => hasControlChars(value, true) };

const LABELS: Record<LeadField, string> = {
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone",
  state: "State",
  age: "Age",
  licensed: "Licensing status",
  commission: "Income preference",
  commitment: "Time commitment",
  referredBy: "Who referred you",
  motivation: "Your answer",
  consent: "Consent",
};

function optionValues(options: readonly SelectOption[]) {
  return new Set(options.map((option) => option.value));
}

const LICENSING_VALUES = optionValues(LICENSING_OPTIONS);
const COMMISSION_VALUES = optionValues(COMMISSION_OPTIONS);
const COMMITMENT_VALUES = optionValues(COMMITMENT_OPTIONS);
const STATE_VALUES = new Set<string>(US_STATES);
const PATH_VALUES = new Set<string>(LEAD_PATHS.map((path) => path.value));

type NormalizedStrings = Record<Exclude<LeadField, "consent">, string>;

/**
 * Core field rules. Inputs are already trimmed strings; anything that was not
 * a string upstream arrives here as "" and fails the required check.
 */
function checkFields(values: NormalizedStrings, consent: boolean): LeadFieldErrors {
  const errors: LeadFieldErrors = {};

  for (const key of LEAD_FIELD_ORDER) {
    if (key === "consent" || key === "motivation") continue;
    if (!values[key]) {
      errors[key] = `${LABELS[key]} is required.`;
    }
  }

  for (const key of ["firstName", "lastName"] as const) {
    const value = values[key];
    if (!value || errors[key]) continue;
    if (value.length > LEAD_LIMITS.nameMax) {
      errors[key] = `${LABELS[key]} must be ${LEAD_LIMITS.nameMax} characters or fewer.`;
    } else if (SINGLE_LINE_CONTROL.test(value)) {
      errors[key] = `${LABELS[key]} contains characters we cannot accept.`;
    }
  }

  if (values.email && !errors.email) {
    if (
      values.email.length > LEAD_LIMITS.emailMax ||
      !EMAIL_PATTERN.test(values.email) ||
      SINGLE_LINE_CONTROL.test(values.email)
    ) {
      errors.email = "Enter a valid email address.";
    }
  }

  if (values.phone && !errors.phone) {
    const digits = values.phone.replace(/\D+/g, "");
    if (
      values.phone.length > LEAD_LIMITS.phoneMaxChars ||
      !PHONE_CHARS.test(values.phone) ||
      digits.length < LEAD_LIMITS.phoneMinDigits ||
      digits.length > LEAD_LIMITS.phoneMaxDigits
    ) {
      errors.phone = "Enter a phone number we can reach you on.";
    }
  }

  if (values.state && !errors.state && !STATE_VALUES.has(values.state)) {
    errors.state = "Choose your state from the list.";
  }

  if (values.age && !errors.age) {
    if (!/^\d{1,3}$/.test(values.age)) {
      errors.age = "Enter your age as a whole number.";
    } else {
      const parsed = Number(values.age);
      if (parsed < LEAD_LIMITS.ageMin) {
        errors.age = `You must be at least ${LEAD_LIMITS.ageMin} to apply.`;
      } else if (parsed > LEAD_LIMITS.ageMax) {
        errors.age = "Enter a valid age.";
      }
    }
  }

  if (values.licensed && !errors.licensed && !LICENSING_VALUES.has(values.licensed)) {
    errors.licensed = "Choose one of the listed options.";
  }
  if (values.commission && !errors.commission && !COMMISSION_VALUES.has(values.commission)) {
    errors.commission = "Choose one of the listed options.";
  }
  if (values.commitment && !errors.commitment && !COMMITMENT_VALUES.has(values.commitment)) {
    errors.commitment = "Choose one of the listed options.";
  }

  if (values.referredBy && !errors.referredBy) {
    if (values.referredBy.length < LEAD_LIMITS.referredByMin) {
      errors.referredBy = "Enter the full name of who referred you.";
    } else if (
      values.referredBy.length > LEAD_LIMITS.referredByMax ||
      SINGLE_LINE_CONTROL.test(values.referredBy)
    ) {
      errors.referredBy = `Keep this to ${LEAD_LIMITS.referredByMax} characters or fewer.`;
    }
  }

  if (values.motivation.length === 0) {
    errors.motivation = "Tell us a little about why you are reaching out.";
  } else if (values.motivation.length < LEAD_LIMITS.motivationMin) {
    errors.motivation = "A sentence or two helps us route you to the right person.";
  } else if (values.motivation.length > LEAD_LIMITS.motivationMax) {
    errors.motivation = `Keep this to ${LEAD_LIMITS.motivationMax} characters or fewer.`;
  } else if (MULTI_LINE_CONTROL.test(values.motivation)) {
    errors.motivation = "Your answer contains characters we cannot accept.";
  }

  if (!consent) {
    errors.consent = "You must accept the Terms of Use and Privacy Policy to apply.";
  }

  return errors;
}

/** Browser-side validation of the controlled form state. */
export function validateLeadForm(values: LeadFormValues): LeadFieldErrors {
  return checkFields(
    {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      state: values.state.trim(),
      age: values.age.trim(),
      licensed: values.licensed,
      commission: values.commission,
      commitment: values.commitment,
      motivation: values.motivation.trim(),
      referredBy: values.referredBy.trim(),
    },
    values.consent === true,
  );
}

export function firstInvalidField(errors: LeadFieldErrors): LeadField | null {
  return LEAD_FIELD_ORDER.find((key) => Boolean(errors[key])) ?? null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readAge(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Number.isInteger(value) ? String(value) : "x";
  }
  return readString(value);
}

export function normalizeRecruiter(value: unknown): { slug: string; replaced: boolean } {
  const raw = readString(value).toLowerCase();
  if (!raw) return { slug: DEFAULT_RECRUITER, replaced: false };
  if (RECRUITER_SLUG.test(raw)) return { slug: raw, replaced: false };
  return { slug: DEFAULT_RECRUITER, replaced: true };
}

/** Keeps only the five known UTM keys with non-empty string values. */
export function normalizeUtm(value: unknown): UtmParams {
  if (!isPlainObject(value)) return {};
  const result: UtmParams = {};
  for (const key of UTM_KEYS) {
    const raw = value[key];
    if (typeof raw !== "string") continue;
    const cleaned = stripControlChars(raw).trim().slice(0, LEAD_LIMITS.utmMax);
    if (cleaned) result[key] = cleaned;
  }
  return result;
}

export function normalizePath(value: unknown): LeadPath | null {
  const raw = readString(value);
  return PATH_VALUES.has(raw) ? (raw as LeadPath) : null;
}

export type ParseResult =
  | { ok: true; lead: ValidLead; recruiterReplaced: boolean }
  | { ok: false; reason: "not_object" | "invalid_fields"; errors: LeadFieldErrors };

/**
 * Server-side parse of an untrusted JSON value. Never trusts truthy
 * whitespace, non-string types, nested objects or consent values other than
 * the boolean `true`.
 */
export function parseLeadPayload(raw: unknown): ParseResult {
  if (!isPlainObject(raw)) {
    return { ok: false, reason: "not_object", errors: {} };
  }

  const values: NormalizedStrings = {
    firstName: readString(raw.firstName),
    lastName: readString(raw.lastName),
    email: readString(raw.email),
    phone: readString(raw.phone),
    state: readString(raw.state),
    age: readAge(raw.age),
    licensed: readString(raw.licensed),
    commission: readString(raw.commission),
    commitment: readString(raw.commitment),
    motivation: readString(raw.motivation),
    referredBy: readString(raw.referredBy),
  };

  const consent = raw.consent === true;
  const errors = checkFields(values, consent);

  if (Object.keys(errors).length > 0) {
    return { ok: false, reason: "invalid_fields", errors };
  }

  const recruiter = normalizeRecruiter(raw.recruiter);

  return {
    ok: true,
    recruiterReplaced: recruiter.replaced,
    lead: {
      ...values,
      age: Number(values.age),
      consent: true,
      recruiter: recruiter.slug,
      utm: normalizeUtm(raw.utm),
      path: normalizePath(raw.path),
    },
  };
}

export function labelForOption(options: readonly SelectOption[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function labelForPath(path: LeadPath | null) {
  if (!path) return null;
  return LEAD_PATHS.find((entry) => entry.value === path)?.label ?? path;
}
