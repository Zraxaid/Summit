import { ArrowRight, Check, Minus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { keyFacts, type Faq, type Step } from "@/lib/recruiting-content";

/**
 * Decorative brand graphic built from the actual Summit mark plus contour
 * lines that echo its ridge. No photography, no people.
 */
export function RidgeGraphic({ className }: { className?: string }) {
  return (
    <div className={`ridge${className ? ` ${className}` : ""}`} aria-hidden="true">
      <svg viewBox="0 0 640 420" className="ridge-lines" focusable="false">
        <defs>
          <linearGradient id="ridge-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0.9 }} />
            <stop offset="1" style={{ stopColor: "var(--color-foreground)", stopOpacity: 0.35 }} />
          </linearGradient>
        </defs>
        <polyline
          className="ridge-line"
          points="0,360 120,300 170,318 300,150 360,214 410,176 520,300 640,262"
        />
        <polyline
          className="ridge-line ridge-line-2"
          points="0,392 110,340 180,352 300,210 362,262 414,232 530,334 640,300"
        />
        <polyline
          className="ridge-line ridge-line-3"
          points="0,416 100,380 190,388 300,270 364,310 418,288 540,368 640,340"
        />
      </svg>
      <Image
        src="/images/summit-mark.png"
        alt=""
        width={512}
        height={512}
        className="ridge-mark"
        sizes="(max-width: 900px) 60vw, 420px"
      />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
  graphic = true,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  children?: React.ReactNode;
  graphic?: boolean;
}) {
  return (
    <section className="hero" aria-labelledby="page-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1 id="page-title">{title}</h1>
          <p className="lead">{lead}</p>
          {children ? <div className="hero-actions">{children}</div> : null}
        </div>
        {graphic ? <RidgeGraphic className="hero-graphic" /> : null}
      </div>
    </section>
  );
}

export function KeyFacts() {
  return (
    <div className="facts-band">
      <dl className="container facts">
        {keyFacts.map((fact) => (
          <div key={fact.term} className="fact">
            <dt>{fact.term}</dt>
            <dd>{fact.detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Section({
  id,
  eyebrow,
  title,
  intro,
  tone = "dark",
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  tone?: "dark" | "light" | "ink";
  children: React.ReactNode;
}) {
  const headingId = `${id}-title`;
  return (
    <section id={id} className={`section tone-${tone}`} aria-labelledby={headingId}>
      <div className="container">
        <header className="section-head">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 id={headingId}>{title}</h2>
          {intro ? <p className="section-intro">{intro}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}

export function NumberedSteps({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="steps">
      {steps.map((step, index) => (
        <li key={step.title} className="step">
          <span className="step-index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function FeatureGrid({ items }: { items: readonly Step[] }) {
  return (
    <ul className="feature-grid">
      {items.map((item) => (
        <li key={item.title} className="feature">
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

export function CheckList({
  items,
  variant = "check",
}: {
  items: readonly string[];
  variant?: "check" | "minus";
}) {
  const Icon = variant === "check" ? Check : Minus;
  return (
    <ul className={`check-list check-list-${variant}`}>
      {items.map((item) => (
        <li key={item}>
          <Icon size={18} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function Callout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <aside className="callout">
      {title ? <p className="callout-title">{title}</p> : null}
      <div>{children}</div>
    </aside>
  );
}

export function FaqList({ items }: { items: readonly Faq[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.question} className="faq-item">
          <summary>
            <h3>{item.question}</h3>
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({
  title,
  body,
  href,
  label,
}: {
  title: string;
  body: string;
  href: string;
  label: string;
}) {
  return (
    <section className="cta-band" aria-labelledby="cta-band-title">
      <div className="container cta-band-inner">
        <div>
          <h2 id="cta-band-title">{title}</h2>
          <p>{body}</p>
        </div>
        <Link href={href} className="button button-primary button-large">
          {label}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-link">
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}
