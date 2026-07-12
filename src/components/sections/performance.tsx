"use client";

import { Reveal, useAnimatedNumber } from "@/components/motion";
import { JoinTeamButton } from "@/components/site-shell";
import { siteCopy } from "@/lib/copy";
import { formatCurrency, formatWholeNumber } from "@/lib/format";
import { homeData } from "@/lib/site-data";

function AnimatedPerformanceKpi({
  label,
  target,
  formatter,
  accent = false,
}: {
  label: string;
  target: number;
  formatter: (value: number) => string;
  accent?: boolean;
}) {
  const { ref, value } = useAnimatedNumber(target, {
    duration: 2200,
    amount: 0.45,
  });

  return (
    <article className={`performance-kpi${accent ? " accent" : ""}`}>
      <span>{label}</span>
      <strong ref={ref}>{formatter(value)}</strong>
    </article>
  );
}

export function PerformanceDashboardSection() {
  return (
    <section id="performance" className="performance-section">
      <Reveal className="section-intro">
        <p className="eyebrow">{homeData.performance.eyebrow}</p>
        <h2>{homeData.performance.title}</h2>
        <p>{homeData.performance.body}</p>
      </Reveal>

      <Reveal className="performance-shell" amount={0.35}>
        <div className="performance-kpis">
          <AnimatedPerformanceKpi
            label="2026 YTD PRODUCTION"
            target={1172409}
            formatter={formatCurrency}
            accent
          />
          <AnimatedPerformanceKpi
            label="ACTIVE AGENTS ON THE TEAM"
            target={21}
            formatter={formatWholeNumber}
          />
        </div>
      </Reveal>

      <Reveal className="outline-band">
        <p>{siteCopy.routes.home.sections.performance.outlineLabel}</p>
        <JoinTeamButton variant="outline">
          {siteCopy.routes.home.sections.performance.ctaLabel}
        </JoinTeamButton>
      </Reveal>
    </section>
  );
}
