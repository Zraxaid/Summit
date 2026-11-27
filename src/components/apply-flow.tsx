'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

import { APPLY_LIMITS, LICENSE_STATUS, STEP_FIELDS, validateApply, type ApplyField, type ApplyValues } from '@/lib/apply/schema';
import './apply-flow.css';

const EMPTY: ApplyValues = { firstName: '', lastName: '', email: '', phone: '', social: '', licensed: '', reason: '', consent: false };
const STEPS = [
  { n: 1, title: 'You', body: 'Name, contact and socials.' },
  { n: 2, title: 'Your why', body: 'Licensing and why Summit.' },
  { n: 3, title: 'We reach out', body: 'A Summit leader contacts you.' },
] as const;

type Step = 1 | 2 | 3;
const FAIL = 'We couldn’t send your application. Please try again in a moment.';

export function ApplyFlow({ contactEmail, contactPhone, contactPhoneRaw }: { contactEmail: string; contactPhone: string; contactPhoneRaw: string }) {
  const uid = useId();
  const [step, setStep] = useState<Step>(1);
  const [values, setValues] = useState<ApplyValues>(EMPTY);
  const [shown, setShown] = useState<Partial<Record<ApplyField, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const errors = useMemo(() => validateApply(values), [values]);

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, [step]);

  const set = <K extends ApplyField>(k: K, v: ApplyValues[K]) => setValues((c) => ({ ...c, [k]: v }));
  const err = (k: ApplyField) => (shown[k] ? errors[k] : undefined);
  const id = (k: string) => `${uid}-${k}`;

  function stepValid(s: 1 | 2) {
    const bad = STEP_FIELDS[s].filter((f) => errors[f]);
    if (bad.length) {
      setShown((c) => ({ ...c, ...Object.fromEntries(STEP_FIELDS[s].map((f) => [f, true])) }));
      document.getElementById(id(bad[0]))?.focus();
      return false;
    }
    return true;
  }

  async function submit() {
    if (!stepValid(2) || sending) return;
    setSending(true);
    setSendError(null);
    try {
      const res = await fetch('/api/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (res.ok && data?.ok) {
        setStep(3);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSendError(data?.message ?? FAIL);
      }
    } catch {
      setSendError(FAIL);
    }
    setSending(false);
  }

  function field(k: 'firstName' | 'lastName' | 'email' | 'phone' | 'social', label: string, props: React.InputHTMLAttributes<HTMLInputElement>, hint?: string) {
    const e = err(k);
    return (
      <div className={`af-field${e ? ' has-error' : ''}`}>
        <label htmlFor={id(k)}>{label}</label>
        {hint ? <p className="af-hint" id={id(k + '-hint')}>{hint}</p> : null}
        <input
          id={id(k)}
          name={k}
          value={values[k]}
          onChange={(ev) => set(k, ev.target.value)}
          onBlur={() => setShown((c) => ({ ...c, [k]: true }))}
          aria-invalid={e ? true : undefined}
          aria-describedby={[hint ? id(k + '-hint') : '', e ? id(k + '-err') : ''].filter(Boolean).join(' ') || undefined}
          required
          {...props}
        />
        {e ? <p className="af-error" id={id(k + '-err')}>{e}</p> : null}
      </div>
    );
  }

  const progress = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="af">
      <aside className="af-side">
        <p className="af-kicker"><span>Summit Impact Group</span><span>Application</span></p>
        <h1 className="af-title">Apply to<br /><span>Summit.</span></h1>
        <p className="af-lead">A few quick questions. Submit it, and someone from Summit will reach out to you.</p>
        <ol className="af-steps">
          {STEPS.map((s) => (
            <li key={s.n} className={s.n === step ? 'is-now' : s.n < step ? 'is-done' : ''} aria-current={s.n === step ? 'step' : undefined}>
              <span className="af-step-dot" aria-hidden="true">{s.n < step ? <Check size={14} /> : String(s.n).padStart(2, '0')}</span>
              <span><b>{s.title}</b><small>{s.body}</small></span>
            </li>
          ))}
        </ol>
      </aside>

      <section className="af-card" aria-labelledby={id('h')}>
        <div className="af-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Application progress"><span style={{ width: `${progress}%` }} /></div>
        <p className="af-count">Step {step} of 3</p>

        {step === 1 ? (
          <form className="af-form" noValidate onSubmit={(e) => { e.preventDefault(); if (stepValid(1)) setStep(2); }}>
            <h2 id={id('h')} ref={headingRef} tabIndex={-1}>First, who are you?</h2>
            <div className="af-grid">
              {field('firstName', 'First name', { autoComplete: 'given-name', maxLength: APPLY_LIMITS.nameMax })}
              {field('lastName', 'Last name', { autoComplete: 'family-name', maxLength: APPLY_LIMITS.nameMax })}
            </div>
            {field('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email', maxLength: APPLY_LIMITS.emailMax })}
            {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', maxLength: 32 })}
            {field('social', 'Instagram or social handle', { autoComplete: 'off', placeholder: '@yourhandle', maxLength: APPLY_LIMITS.socialMax }, 'We like to see who we’re talking to.')}
            <div className="af-actions"><span /><button type="submit" className="af-next">Continue <ArrowRight size={18} aria-hidden="true" /></button></div>
          </form>
        ) : null}

        {step === 2 ? (
          <form className="af-form" noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            <h2 id={id('h')} ref={headingRef} tabIndex={-1}>Now, your why.</h2>
            <fieldset className={`af-field af-choice${err('licensed') ? ' has-error' : ''}`} aria-describedby={err('licensed') ? id('licensed-err') : undefined}>
              <legend>Are you licensed?</legend>
              <div className="af-choices">
                {LICENSE_STATUS.map((o, i) => (
                  <label key={o.value} className={values.licensed === o.value ? 'is-on' : ''}>
                    <input id={i === 0 ? id('licensed') : undefined} type="radio" name="licensed" value={o.value} checked={values.licensed === o.value} onChange={() => { set('licensed', o.value); setShown((c) => ({ ...c, licensed: true })); }} />
                    <b>{o.label}</b><small>{o.hint}</small>
                  </label>
                ))}
              </div>
              {err('licensed') ? <p className="af-error" id={id('licensed-err')}>{err('licensed')}</p> : null}
            </fieldset>
            <div className={`af-field${err('reason') ? ' has-error' : ''}`}>
              <label htmlFor={id('reason')}>Why do you want to join Summit?</label>
              <p className="af-hint" id={id('reason-hint')}>What are you looking for, and what would make this worth it for you?</p>
              <textarea id={id('reason')} name="reason" rows={5} maxLength={APPLY_LIMITS.reasonMax} value={values.reason} onChange={(e) => set('reason', e.target.value)} onBlur={() => setShown((c) => ({ ...c, reason: true }))} aria-invalid={err('reason') ? true : undefined} aria-describedby={[id('reason-hint'), err('reason') ? id('reason-err') : ''].filter(Boolean).join(' ')} required />
              <p className="af-counter" aria-hidden="true">{values.reason.trim().length} / {APPLY_LIMITS.reasonMax}</p>
              {err('reason') ? <p className="af-error" id={id('reason-err')}>{err('reason')}</p> : null}
            </div>
            <div className={`af-consent${err('consent') ? ' has-error' : ''}`}>
              <input id={id('consent')} type="checkbox" checked={values.consent} onChange={(e) => { set('consent', e.target.checked); setShown((c) => ({ ...c, consent: true })); }} aria-invalid={err('consent') ? true : undefined} aria-describedby={err('consent') ? id('consent-err') : undefined} />
              <label htmlFor={id('consent')}>Summit can contact me by call, text and email about this application. I agree to the <Link href="/terms-of-use">Terms of Use</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</label>
              {err('consent') ? <p className="af-error" id={id('consent-err')}>{err('consent')}</p> : null}
            </div>
            {sendError ? <p className="af-warn" role="alert">{sendError} Or reach us at <a href={'mailto:' + contactEmail}>{contactEmail}</a> / <a href={'tel:' + contactPhoneRaw}>{contactPhone}</a>.</p> : null}
            <div className="af-actions">
              <button type="button" className="af-back" onClick={() => setStep(1)}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
              <button type="submit" className="af-next" aria-disabled={sending}>{sending ? 'Sending…' : <>Submit application <ArrowRight size={18} aria-hidden="true" /></>}</button>
            </div>
          </form>
        ) : null}

        {step === 3 ? (
          <div className="af-book af-done">
            <span className="af-done-mark" aria-hidden="true"><Check size={30} /></span>
            <h2 id={id('h')} ref={headingRef} tabIndex={-1}>Application received.</h2>
            <p className="af-sub" role="status">Thanks, {values.firstName}. Someone from Summit will reach out soon at <b>{values.phone}</b> or <b>{values.email}</b>. Keep an eye on your texts and inbox.</p>
            <ul className="af-next-list">
              <li><b>01</b> We review your application.</li>
              <li><b>02</b> A Summit leader contacts you.</li>
              <li><b>03</b> You talk through the role and ask anything.</li>
            </ul>
            <p className="af-hint">Questions before then? <a href={'mailto:' + contactEmail}>{contactEmail}</a> · <a href={'tel:' + contactPhoneRaw}>{contactPhone}</a></p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
