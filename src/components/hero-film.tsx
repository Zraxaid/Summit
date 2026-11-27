'use client';

import { useEffect, useRef } from 'react';
import { Play, X } from 'lucide-react';

/** Full-bleed muted background loop plus a "Watch the intro" player with sound. */
export function HeroBackdrop({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); return; }
    v.play().catch(() => {});
  }, []);
  return (
    <div className="summit-hero-backdrop" aria-hidden="true">
      <video ref={ref} src={src} poster={poster} muted loop playsInline autoPlay preload="metadata" tabIndex={-1} />
    </div>
  );
}

export function WatchIntro({ src, poster }: { src: string; poster: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const open = () => { dialog.current?.showModal(); video.current?.play().catch(() => {}); };
  const close = () => { video.current?.pause(); dialog.current?.close(); };
  return (
    <>
      <button type="button" className="summit-watch" onClick={open}>
        <span className="summit-watch-icon"><Play size={16} aria-hidden="true" /></span>
        Watch the intro <small>1:43</small>
      </button>
      <dialog
        ref={dialog}
        className="summit-intro-dialog"
        aria-label="Summit Impact Group introduction with Brendan Forsyth"
        onClose={() => video.current?.pause()}
        onClick={(e) => { if (e.target === dialog.current) close(); }}
      >
        <button type="button" className="summit-dialog-close" onClick={close} aria-label="Close video"><X size={20} aria-hidden="true" /></button>
        <video ref={video} controls playsInline preload="none" poster={poster}>
          <source src={src} type="video/mp4" />
          Your browser does not support video. <a href={src}>Watch the Summit introduction</a>.
        </video>
      </dialog>
    </>
  );
}
