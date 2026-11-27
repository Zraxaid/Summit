'use client';

import { useEffect, useRef, useState } from 'react';

type Point = { month: string; short: string; name: string; abbr: string; year: string; newYear: boolean; label: string; value: number; display: string };

const W = 1000;
const H = 380;
const PAD = { top: 70, right: 40, bottom: 46, left: 40 };

/** Summit's real monthly submitted AP drawn as a mountain ridge. The ridge
 * line draws in when scrolled into view; reduced motion shows it complete. */
export function ClimbChart({ series }: { series: readonly Point[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Reduced motion: CSS shows the chart fully drawn, no observer needed.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDrawn(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const max = Math.max(...series.map((p) => p.value));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const pts = series.map((p, i) => ({
    ...p,
    x: PAD.left + (series.length === 1 ? innerW / 2 : (i / (series.length - 1)) * innerW),
    y: PAD.top + innerH - (p.value / max) * innerH,
  }));
  const ridge = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${ridge} L${pts[pts.length - 1].x.toFixed(1)},${H - PAD.bottom} L${pts[0].x.toFixed(1)},${H - PAD.bottom} Z`;
  const peak = pts.reduce((a, b) => (b.value > a.value ? b : a));
  const first = pts[0];
  const shown = active !== null ? pts[active] : null;

  return (
    <div className={`summit-climb${drawn ? ' is-drawn' : ''}`} ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="climb-title climb-desc" preserveAspectRatio="none" className="summit-climb-svg">
        <title id="climb-title">Summit team submitted annual premium by month</title>
        <desc id="climb-desc">{`From ${first.display} in ${first.label} to ${pts[pts.length - 1].display} in ${pts[pts.length - 1].label}.`}</desc>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={PAD.left} x2={W - PAD.right} y1={PAD.top + innerH * f} y2={PAD.top + innerH * f} className="summit-climb-grid" />
        ))}
        <path d={area} className="summit-climb-area" />
        <path d={ridge} className="summit-climb-ridge" />
        {pts.map((p, i) => (
          <g key={p.month} className={`summit-climb-point${i === active ? ' is-active' : ''}`} style={{ transitionDelay: `${0.9 + i * 0.06}s` }}>
            <line x1={p.x} x2={p.x} y1={p.y} y2={H - PAD.bottom} className="summit-climb-stem" />
            <circle cx={p.x} cy={p.y} r={i === pts.length - 1 ? 7 : 4} />
            <rect
              x={p.x - innerW / (2 * Math.max(series.length - 1, 1))}
              y={PAD.top - 20}
              width={innerW / Math.max(series.length - 1, 1)}
              height={innerH + 20}
              className="summit-climb-hit"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            />
          </g>
        ))}
        <g className="summit-climb-flag">
          <line x1={peak.x} x2={peak.x} y1={peak.y - 12} y2={peak.y - 48} />
          <path d={`M${peak.x},${peak.y - 48} l26,8 l-26,8 z`} />
        </g>
      </svg>
      <div className="summit-climb-labels" aria-hidden="true">
        {pts.map((p, i) => (
          <span key={p.month} style={{ left: `${(p.x / W) * 100}%` }} className={`${i % 3 === 0 || p.newYear || i === pts.length - 1 ? 'keep' : 'thin'}${p.newYear ? ' new-year' : ''}`}>
            <b className="full">{p.name}</b><b className="abbr">{p.abbr}</b>{p.newYear ? <em>{p.year}</em> : null}
          </span>
        ))}
      </div>
      <div className="summit-climb-callouts" aria-hidden="true">
        <span className="start" style={{ left: `${(first.x / W) * 100}%`, top: `${(first.y / H) * 100}%` }}>
          <b>{first.display}</b>{first.label} · first policies
        </span>
        <span className="peak" style={{ left: `${(peak.x / W) * 100}%`, top: `${(peak.y / H) * 100}%` }}>
          <b>{peak.display}</b>{peak.label}
        </span>
        {shown && shown !== peak && shown !== first ? (
          <span className="hover" style={{ left: `${(shown.x / W) * 100}%`, top: `${(shown.y / H) * 100}%` }}>
            <b>{shown.display}</b>{shown.label}
          </span>
        ) : null}
      </div>
      <table className="visually-hidden">
        <caption>Team submitted annual premium by month</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Submitted AP</th></tr></thead>
        <tbody>{series.map((p) => <tr key={p.month}><th scope="row">{p.label}</th><td>{p.display}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
