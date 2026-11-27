"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { readUtm } from "@/lib/attribution";
import { leadMessages } from "@/lib/lead/messages";
import {
  COMMISSION_OPTIONS,
  COMMITMENT_OPTIONS,
  DEFAULT_RECRUITER,
  LEAD_LIMITS,
  LEAD_PATHS,
  LICENSING_OPTIONS,
  US_STATES,
  firstInvalidField,
  validateLeadForm,
  type LeadField,
  type LeadFieldErrors,
  type LeadFormValues,
  type LeadPath,
  type SelectOption,
} from "@/lib/lead/schema";
import { getRecruiter } from "@/lib/recruiters";
import { formCopy } from "@/lib/recruiting-content";

const emptyValues: LeadFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  state: "",
  age: "",
  licensed: "",
  commission: "",
  commitment: "",
  motivation: "",
  referredBy: "",
  consent: false,
};

type Status =
  | { type: "idle"; message: "" }
  | { type: "submitting"; message: string }
  | { type: "error"; message: string }
  | { type: "success"; message: string };

export type LeadFormProps = {
  /** Recruiter slug for attribution. null means the default "summit". */
  recruiterSlug?: string | null;
  initialPath?: LeadPath | null;
  /** Focus the first field on mount (used by the modal). */
  autoFocus?: boolean;
  successHeadingLevel?: "h2" | "h3";
};

function readMessage(payload: unknown): string | null {
  if (typeof payload === "object" && payload !== null && "message" in payload) {
    const message = (payload as { message: unknown }).message;
    return typeof message === "string" && message ? message : null;
  }
  return null;
}

export function LeadForm({
  recruiterSlug = null,
  initialPath = null,
  autoFocus = false,
  successHeadingLevel = "h2",
}: LeadFormProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const [values, setValues] = useState<LeadFormValues>(emptyValues);
  const [path, setPath] = useState<LeadPath | "">(initialPath ?? "");
  const [touched, setTouched] = useState<Partial<Record<LeadField, boolean>>>({});
  const [showAllErrors, setShowAllErrors] = useState(false);
  const [status, setStatus] = useState<Status>({ type: "idle", message: "" });

  // "Who referred you?" is pre-filled from the recruiter link until the
  // applicant edits it. Attribution (recruiter slug) is sent separately and
  // does not change when this text is edited.
  const recruiter = recruiterSlug ? getRecruiter(recruiterSlug) : null;
  const autoReferredBy = recruiter?.name ?? "";
  const [referredByEdited, setReferredByEdited] = useState(false);
  const referredBy = referredByEdited ? values.referredBy : autoReferredBy;

  const errors = useMemo<LeadFieldErrors>(
    () => validateLeadForm({ ...values, referredBy }),
    [values, referredBy],
  );

  useEffect(() => {
    if (autoFocus) formRef.current?.querySelector<HTMLElement>('[name="firstName"]')?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (status.type === "success") successRef.current?.focus();
  }, [status.type]);

  const visibleError = (field: LeadField) =>
    showAllErrors || touched[field] ? errors[field] : undefined;

  const fieldId = (field: string) => `${uid}-${field}`;
  const errorId = (field: string) => `${uid}-${field}-error`;
  const hintId = (field: string) => `${uid}-${field}-hint`;

  function describedBy(field: LeadField, hasHint = false) {
    const ids = [hasHint ? hintId(field) : null, visibleError(field) ? errorId(field) : null].filter(
      Boolean,
    );
    return ids.length ? ids.join(" ") : undefined;
  }

  function update<K extends keyof LeadFormValues>(key: K, value: LeadFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setStatus((current) => (current.type === "error" ? { type: "idle", message: "" } : current));
  }

  function touch(field: LeadField) {
    setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.type === "submitting") return;

    setShowAllErrors(true);
    const firstError = firstInvalidField(errors);

    if (firstError) {
      setStatus({ type: "error", message: formCopy.errorSummary });
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }

    setStatus({ type: "submitting", message: formCopy.submittingStatus });

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          referredBy,
          recruiter: recruiterSlug ?? DEFAULT_RECRUITER,
          utm: readUtm(),
          ...(path ? { path } : {}),
        }),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      const ok =
        response.ok &&
        typeof payload === "object" &&
        payload !== null &&
        (payload as { ok?: unknown }).ok === true;

      if (!ok) {
        setStatus({ type: "error", message: readMessage(payload) ?? leadMessages.unavailable });
        return;
      }

      setValues(emptyValues);
      setTouched({});
      setReferredByEdited(false);
      setShowAllErrors(false);
      setStatus({ type: "success", message: readMessage(payload) ?? leadMessages.success });
    } catch {
      setStatus({ type: "error", message: leadMessages.networkError });
    }
  }

  const SuccessHeading = successHeadingLevel;

  if (status.type === "success") {
    return (
      <div className="form-success" role="status">
        <SuccessHeading ref={successRef} tabIndex={-1}>
          {formCopy.successTitle}
        </SuccessHeading>
        <p>{status.message}</p>
        <p className="muted">{formCopy.successNext}</p>
      </div>
    );
  }

  function renderSelect(
    field: "state" | "licensed" | "commission" | "commitment",
    label: string,
    options: readonly SelectOption[],
    placeholder: string,
    extra?: { autoComplete?: string },
  ) {
    const error = visibleError(field);
    return (
      <div className="field">
        <label htmlFor={fieldId(field)}>{label}</label>
        <select
          id={fieldId(field)}
          name={field}
          value={values[field]}
          autoComplete={extra?.autoComplete}
          onChange={(event) => {
            update(field, event.target.value);
            touch(field);
          }}
          onBlur={() => touch(field)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(field)}
          required
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error ? (
          <p id={errorId(field)} className="field-error">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  function renderInput(
    field: "firstName" | "lastName" | "email" | "phone" | "age",
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement>,
  ) {
    const error = visibleError(field);
    return (
      <div className="field">
        <label htmlFor={fieldId(field)}>{label}</label>
        <input
          id={fieldId(field)}
          name={field}
          value={values[field]}
          onChange={(event) => update(field, event.target.value)}
          onBlur={() => touch(field)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(field)}
          required
          {...props}
        />
        {error ? (
          <p id={errorId(field)} className="field-error">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  const stateOptions = US_STATES.map((name) => ({ value: name, label: name }));
  const isSubmitting = status.type === "submitting";

  return (
    <form ref={formRef} className="lead-form" onSubmit={handleSubmit} noValidate>
      {recruiter ? (
        <p className="form-attribution">
          {formCopy.attributionPrefix} <strong>{recruiter.name}</strong>.
        </p>
      ) : null}

      <p className="form-note">{formCopy.requiredNote}</p>

      <fieldset className="field path-field">
        <legend>
          {formCopy.pathLegend} <span className="optional">{formCopy.pathOptional}</span>
        </legend>
        <div className="path-options">
          {LEAD_PATHS.map((option) => (
            <label key={option.value} className="path-option">
              <input
                type="radio"
                name="path"
                value={option.value}
                checked={path === option.value}
                onChange={() => setPath(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="form-grid">
        {renderInput("firstName", "First name", {
          autoComplete: "given-name",
          maxLength: LEAD_LIMITS.nameMax,
        })}
        {renderInput("lastName", "Last name", {
          autoComplete: "family-name",
          maxLength: LEAD_LIMITS.nameMax,
        })}
        {renderInput("email", "Email", {
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          maxLength: LEAD_LIMITS.emailMax,
        })}
        {renderInput("phone", "Phone", {
          type: "tel",
          autoComplete: "tel",
          inputMode: "tel",
          maxLength: LEAD_LIMITS.phoneMaxChars,
        })}
        {renderSelect("state", "State", stateOptions, formCopy.statePlaceholder, {
          autoComplete: "address-level1",
        })}
        {renderInput("age", "Age", {
          type: "number",
          inputMode: "numeric",
          min: LEAD_LIMITS.ageMin,
          max: LEAD_LIMITS.ageMax,
          step: 1,
        })}
      </div>

      {renderSelect("licensed", formCopy.licensingLabel, LICENSING_OPTIONS, formCopy.selectPlaceholder)}
      {renderSelect("commission", formCopy.commissionLabel, COMMISSION_OPTIONS, formCopy.selectPlaceholder)}
      {renderSelect("commitment", formCopy.commitmentLabel, COMMITMENT_OPTIONS, formCopy.selectPlaceholder)}

      <div className="field">
        <label htmlFor={fieldId("referredBy")}>{formCopy.referredByLabel}</label>
        <p id={hintId("referredBy")} className="field-hint">
          {formCopy.referredByHint}
        </p>
        <input
          id={fieldId("referredBy")}
          name="referredBy"
          autoComplete="off"
          maxLength={LEAD_LIMITS.referredByMax}
          value={referredBy}
          onChange={(event) => {
            if (!referredByEdited) setReferredByEdited(true);
            update("referredBy", event.target.value);
          }}
          onBlur={() => touch("referredBy")}
          aria-invalid={visibleError("referredBy") ? true : undefined}
          aria-describedby={describedBy("referredBy", true)}
          required
        />
        {visibleError("referredBy") ? (
          <p id={errorId("referredBy")} className="field-error">
            {visibleError("referredBy")}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor={fieldId("motivation")}>{formCopy.motivationLabel}</label>
        <p id={hintId("motivation")} className="field-hint">
          {formCopy.motivationHint}
        </p>
        <textarea
          id={fieldId("motivation")}
          name="motivation"
          rows={4}
          maxLength={LEAD_LIMITS.motivationMax}
          value={values.motivation}
          onChange={(event) => update("motivation", event.target.value)}
          onBlur={() => touch("motivation")}
          aria-invalid={visibleError("motivation") ? true : undefined}
          aria-describedby={describedBy("motivation", true)}
          required
        />
        {visibleError("motivation") ? (
          <p id={errorId("motivation")} className="field-error">
            {visibleError("motivation")}
          </p>
        ) : null}
      </div>

      <div className="field consent-field">
        <div className="consent-row">
          <input
            id={fieldId("consent")}
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(event) => {
              update("consent", event.target.checked);
              touch("consent");
            }}
            aria-invalid={visibleError("consent") ? true : undefined}
            aria-describedby={describedBy("consent")}
          />
          <label htmlFor={fieldId("consent")}>
            {formCopy.consentPrefix} <Link href="/terms-of-use">Terms of Use</Link>{" "}
            {formCopy.consentMiddle} <Link href="/privacy-policy">Privacy Policy</Link>
            {formCopy.consentSuffix}
          </label>
        </div>
        {visibleError("consent") ? (
          <p id={errorId("consent")} className="field-error">
            {visibleError("consent")}
          </p>
        ) : null}
      </div>

      <div
        className={`form-status${status.type === "error" ? " is-error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {status.message}
      </div>

      <button type="submit" className="button button-primary button-block" aria-disabled={isSubmitting}>
        {isSubmitting ? formCopy.submitting : formCopy.submit}
      </button>
    </form>
  );
}
