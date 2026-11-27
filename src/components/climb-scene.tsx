'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Point = { month: string; name: string; abbr: string; year: string; newYear: boolean; label: string; value: number; display: string };

const W = 1200;
const H = 360;
const PAD = { top: 56, right: 48, bottom: 8, left: 48 };
/** Share of the scroll spent climbing; the rest holds on the summit. */
const CLIMB = 0.86;

const wholeDollars = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

/** Decorative back ranges, generated once so server and client match. */
function range(seed: number, base: number, amp: number, peaks: number) {
  const pts: string[] = [`M0,${H}`];
  for (let i = 0; i <= peaks; i++) {
    const x = (i / peaks) * W;
    const wobble = Math.sin(i * 1.7 + seed) * 0.5 + Math.sin(i * 0.63 + seed * 2.1) * 0.5;
    const y = base - (i % 2 ? amp * (0.55 + 0.45 * Math.abs(wobble)) : amp * 0.18 * Math.abs(wobble));
    pts.push(`L${x.toFixed(1)},${y.toFixed(1)}`);
  }
  pts.push(`L${W},${H} Z`);
  return pts.join(' ');
}
const BACK = range(1.3, H - 40, 150, 14);
const MID = range(4.2, H - 10, 95, 18);

/**
 * Scroll-driven climb: the section pins, and scrolling walks the team's real
 * monthly submitted AP from the first month to the latest. Each step shows
 * one month only (no running totals). Without JS or with reduced motion it
 * renders the finished climb.
 */
export function ClimbScene({ series }: { series: readonly Point[] }) {
  const wrap = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);
  const [shownValue, setShownValue] = useState(series[series.length - 1].value);
  const shownRef = useRef(shownValue);

  const n = series.length;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const geo = useMemo(() => {
    const max = Math.max(...series.map((p) => p.value));
    const pts = series.map((p, i) => ({
      ...p,
      x: PAD.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW),
      y: PAD.top + innerH - (p.value / max) * innerH,
    }));
    const ridge = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const area = `${ridge} L${pts[n - 1].x.toFixed(1)},${H} L${pts[0].x.toFixed(1)},${H} Z`;
    let best = -Infinity;
    const record = series.map((p) => { const r = p.value > best; best = Math.max(best, p.value); return r; });
    const peakIndex = pts.reduce((a, p, i) => (p.value > pts[a].value ? i : a), 0);
    return { pts, ridge, area, record, peakIndex };
  }, [series, n, innerW, innerH]);

  // Scroll position -> progress (0..1). setState only inside rAF callbacks.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setProgress(1); return; }
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setProgress(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(measure); };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);

  const t = Math.min(1, progress / CLIMB) * (n - 1);
  const index = Math.min(n - 1, Math.round(t));
  const atSummit = progress >= CLIMB + 0.02;
  const lo = Math.floor(t);
  const hi = Math.min(n - 1, lo + 1);
  const f = t - lo;
  const climber = {
    x: geo.pts[lo].x + (geo.pts[hi].x - geo.pts[lo].x) * f,
    y: geo.pts[lo].y + (geo.pts[hi].y - geo.pts[lo].y) * f,
  };
  const current = geo.pts[index];

  // Roll the big number to the current month's figure.
  useEffect(() => {
    const target = series[index].value;
    const from = shownRef.current;
    if (from === target) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const duration = reduced ? 0 : 520;
    let raf = requestAnimationFrame(function tick(now) {
      const k = duration ? Math.min(1, (now - start) / duration) : 1;
      const v = from + (target - from) * (1 - Math.pow(1 - k, 3));
      shownRef.current = v;
      setShownValue(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [index, series]);

  const badge = index === 0 ? 'First policies' : geo.record[index] ? 'New high' : null;
  const last = geo.pts[n - 1];
  const latestIsPeak = geo.peakIndex === n - 1;

  return (
    <section
      id="our-numbers"
      ref={wrap}
      className={`summit-scene${atSummit ? ' at-summit' : ''}`}
      style={{ '--steps': n } as React.CSSProperties}
      aria-labelledby="our-numbers-title"
      data-section="03"
    >
      <div className="summit-scene-pin">
        <svg className="summit-scene-ranges" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={BACK} className="back" style={{ transform: `translateY(${(1 - progress) * 30}px)` }} />
          <path d={MID} className="mid" style={{ transform: `translateY(${(1 - progress) * 16}px)` }} />
        </svg>
        <span className="summit-scene-ghost" aria-hidden="true" key={`g-${current.month}`}>{current.name}</span>

        <div className="container summit-scene-inner">
          <header className="summit-scene-top">
            <p className="summit-section-label"><span>03</span><span>Our numbers</span></p>
            <h2 id="our-numbers-title" className="visually-hidden">Team submitted annual premium, month by month</h2>
            <p className="summit-scene-step" aria-hidden="true"><b>{String(index + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}</p>
          </header>

          <div className="summit-scene-readout" aria-hidden="true">
            <p className="summit-scene-month" key={`m-${current.month}`}>
              {current.name} <span>{current.year}</span>
              {badge ? <em>{badge}</em> : null}
            </p>
            <p className="summit-scene-value">{wholeDollars(shownValue)}</p>
            <p className="summit-scene-caption">
              {atSummit && latestIsPeak ? `${last.label}. Our biggest month yet.` : 'Team submitted annual premium that month.'}
            </p>
          </div>
          <p className="visually-hidden">
            {`Summit's team submitted ${last.display} in annual premium in ${last.label}${latestIsPeak ? ', our biggest month so far' : ''}. The first policies were written in ${geo.pts[0].label}.`}
          </p>

          <div className="summit-scene-chart">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <clipPath id="climb-reveal"><rect x="0" y="0" width={climber.x} height={H} /></clipPath>
                <linearGradient id="climb-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#21b6ff" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#21b6ff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={geo.ridge} className="trail" />
              <g clipPath="url(#climb-reveal)">
                <path d={geo.area} fill="url(#climb-fill)" />
                <path d={geo.ridge} className="ridge" />
              </g>
            </svg>
            <div className="summit-scene-dots" aria-hidden="true">
              {geo.pts.map((p, i) => (
                <span key={p.month} style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }} className={[i <= t + 0.001 ? 'passed' : '', i === index ? 'current' : ''].join(' ')} />
              ))}
              <span className="summit-scene-flag" style={{ left: `${(last.x / W) * 100}%`, top: `${(last.y / H) * 100}%` }} />
              <span className="summit-scene-climber" style={{ left: `${(climber.x / W) * 100}%`, top: `${(climber.y / H) * 100}%` }} />
            </div>
            <div className="summit-scene-tag" style={{ left: `${(climber.x / W) * 100}%`, top: `${(climber.y / H) * 100}%` }} aria-hidden="true">
              {current.display}
            </div>
            <ol className="summit-scene-months" aria-hidden="true">
              {geo.pts.map((p, i) => (
                <li
                  key={p.month}
                  style={{ left: `${(p.x / W) * 100}%` }}
                  className={[i === index ? 'is-current' : '', i < index ? 'is-passed' : '', i % 3 === 0 || p.newYear || i === n - 1 ? 'keep' : 'thin'].join(' ')}
                >
                  <b className="full">{p.name}</b><b className="abbr">{p.abbr}</b>{p.newYear ? <i>{p.year}</i> : null}
                </li>
              ))}
            </ol>
          </div>

          <p className="summit-scene-note">
            Retention policy export, completed months only, updated monthly. Team totals include agents who have since left. Submitted AP is not personal income or issued business. Results are not typical or guaranteed.
          </p>
        </div>
      </div>

      <table className="visually-hidden">
        <caption>Team submitted annual premium by month</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Submitted AP</th></tr></thead>
        <tbody>{series.map((p) => <tr key={p.month}><th scope="row">{p.label}</th><td>{p.display}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
