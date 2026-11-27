'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * UNRG-style scroll rail, Summit version: the page is a climb from Base to
 * Summit. The line fills as you scroll, the current stop glows and each stop
 * jumps to its section. Also reveals [data-reveal] items as they enter view.
 * Everything stays visible without JavaScript or with reduced motion.
 */
const STOPS = [
  { target: '[data-section="01"]', label: 'Base' },
  { target: '#why-summit', label: 'Why' },
  { target: '#our-numbers', label: 'Numbers' },
  { target: '#mentorship', label: 'Mentors' },
  { target: '#how-it-works', label: 'Process' },
  { target: '#fit', label: 'Fit' },
  { target: '#faq', label: 'Answers' },
  { target: '#your-turn', label: 'Summit' },
] as const;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ClimbRail() {
  const [active, setActive] = useState(0);
  const [fill, setFill] = useState(0);
  const [progress, setProgress] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const measure = () => {
      frame.current = 0;
      const marker = window.innerHeight * 0.42;
      const tops = STOPS.map((stop) => {
        const el = document.querySelector(stop.target);
        return el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
      });
      let index = 0;
      tops.forEach((top, i) => { if (top <= marker) index = i; });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) index = STOPS.length - 1;
      let fraction = 0;
      if (!atBottom && index < STOPS.length - 1) {
        const span = tops[index + 1] - tops[index];
        if (span > 0 && Number.isFinite(span)) fraction = Math.min(1, Math.max(0, (marker - tops[index]) / span));
      }
      setActive(index);
      setFill(Math.min(1, (index + fraction) / (STOPS.length - 1)));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => { if (!frame.current) frame.current = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    // Scroll reveals, opt-in only when motion is allowed.
    const root = document.querySelector('.summit-home');
    let observer: IntersectionObserver | null = null;
    if (root && !prefersReducedMotion() && 'IntersectionObserver' in window) {
      root.classList.add('summit-reveal-ready');
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            observer?.unobserve(entry.target);
          }
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      root.querySelectorAll('[data-reveal]').forEach((el) => observer?.observe(el));
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame.current) cancelAnimationFrame(frame.current);
      observer?.disconnect();
      root?.classList.remove('summit-reveal-ready');
    };
  }, []);

  const go = (target: string) => {
    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="summit-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
      <nav className="summit-rail" aria-label="Page progress">
        <div className="summit-rail-track" aria-hidden="true"><span style={{ transform: `scaleY(${fill})` }} /></div>
        <ol>
          {STOPS.map((stop, i) => (
            <li key={stop.label}>
              <button
                type="button"
                data-state={i === active ? 'now' : i < active ? 'past' : 'next'}
                aria-current={i === active ? 'step' : undefined}
                onClick={() => go(stop.target)}
              >
                <span className="summit-rail-label">{stop.label}</span>
                <span className="summit-rail-dot" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
