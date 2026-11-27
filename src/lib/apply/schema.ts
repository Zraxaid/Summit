/**
 * Short application (Nov 27, 2026 owner brief): name, email, phone, social
 * handle, licensed or unlicensed, reason for joining. Shared by the browser
 * flow and POST /api/apply. No React / Next / SDK imports.
 */

export const APPLY_LIMITS = {
  nameMax: 80,
  emailMax: 254,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
  socialMin: 2,
  socialMax: 120,
  reasonMin: 15,
  reasonMax: 1500,
  bodyMaxChars: 10_000,
} as const;

export const LICENSE_STATUS = [
  { value: 'licensed', label: 'Licensed', hint: 'I have an active life insurance license.' },
  { value: 'unlicensed', label: 'Unlicensed', hint: 'Not yet. I’m ready to get licensed.' },
] as const;

export type LicenseStatus = (typeof LICENSE_STATUS)[number]['value'];

export type ApplyValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  social: string;
  licensed: LicenseStatus | '';
  reason: string;
  consent: boolean;
};

export type ApplyField = keyof ApplyValues;
export type ApplyErrors = Partial<Record<ApplyField, string>>;

export const STEP_FIELDS: Record<1 | 2, ApplyField[]> = {
  1: ['firstName', 'lastName', 'email', 'phone', 'social'],
  2: ['licensed', 'reason', 'consent'],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function digits(value: string) {
  return value.replace(/\D/g, '');
}

export function validateApply(v: ApplyValues): ApplyErrors {
  const e: ApplyErrors = {};
  const name = (s: string) => s.trim().length >= 1 && s.trim().length <= APPLY_LIMITS.nameMax;
  if (!name(v.firstName)) e.firstName = 'Enter your first name.';
  if (!name(v.lastName)) e.lastName = 'Enter your last name.';
  if (!EMAIL_RE.test(v.email.trim()) || v.email.trim().length > APPLY_LIMITS.emailMax) e.email = 'Enter a valid email address.';
  const d = digits(v.phone);
  if (d.length < APPLY_LIMITS.phoneMinDigits || d.length > APPLY_LIMITS.phoneMaxDigits) e.phone = 'Enter a phone number we can call or text.';
  const s = v.social.trim();
  if (s.length < APPLY_LIMITS.socialMin || s.length > APPLY_LIMITS.socialMax) e.social = 'Add your Instagram or other social handle.';
  if (v.licensed !== 'licensed' && v.licensed !== 'unlicensed') e.licensed = 'Choose licensed or unlicensed.';
  const r = v.reason.trim();
  if (r.length < APPLY_LIMITS.reasonMin) e.reason = 'Tell us a little more (a sentence or two).';
  else if (r.length > APPLY_LIMITS.reasonMax) e.reason = 'Keep it under 1,500 characters.';
  if (!v.consent) e.consent = 'Please agree so we can contact you.';
  return e;
}

export type ValidApplication = Omit<ApplyValues, 'licensed' | 'consent'> & { licensed: LicenseStatus; consent: true };

/** Parse an untrusted JSON body into a valid application, or field errors. */
export function parseApplication(body: unknown): { ok: true; value: ValidApplication } | { ok: false; errors: ApplyErrors } {
  const o = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const str = (k: string) => (typeof o[k] === 'string' ? (o[k] as string) : '');
  const values: ApplyValues = {
    firstName: str('firstName').trim(),
    lastName: str('lastName').trim(),
    email: str('email').trim().toLowerCase(),
    phone: str('phone').trim(),
    social: str('social').trim(),
    licensed: (str('licensed') as LicenseStatus) || '',
    reason: str('reason').trim(),
    consent: o.consent === true,
  };
  const errors = validateApply(values);
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { ...values, licensed: values.licensed as LicenseStatus, consent: true } };
}

/** Turns "@handle", "handle" or a profile URL into a clickable Instagram-style link when possible. */
export function socialLink(handle: string) {
  const h = handle.trim();
  if (/^https?:\/\//i.test(h)) return h;
  const clean = h.replace(/^@/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(clean) ? `https://www.instagram.com/${clean}/` : null;
}
