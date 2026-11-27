'use client';

import { useEffect, useRef, useState } from 'react';

/** Counts a display figure such as "$553.6K" up from zero when
 * it scrolls into view. The final value is rendered on the server, kept in
 * the accessible text, and shown immediately with reduced motion. */
function parse(value: string) {
  const match = value.match(/^(\D*)([\d,]*\.?\d+)(\D*)$/);
  if (!match) return null;
  const [, prefix, number, suffix] = match;
  const decimals = number.includes('.') ? number.split('.')[1].length : 0;
  return { prefix, suffix, target: Number(number.replace(/,/g, '')), decimals, grouped: number.includes(',') };
}

function format(n: number, p: NonNullable<ReturnType<typeof parse>>) {
  const fixed = p.grouped
    ? n.toLocaleString('en-US', { minimumFractionDigits: p.decimals, maximumFractionDigits: p.decimals })
    : n.toFixed(p.decimals);
  return p.prefix + fixed + p.suffix;
}

export function CountUp({ value }: { value: string }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const parsed = parse(value);
    const el = ref.current;
    if (!parsed || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    let raf = 0;
    setDisplay(format(0, parsed));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 1300;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(t < 1 ? format(parsed.target * eased, parsed) : value);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return (
    <span ref={ref} className="summit-count">
      <span className="visually-hidden">{value}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
