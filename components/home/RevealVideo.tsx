"use client";

import { useEffect, useRef, useState } from "react";

/** Co-partner reveal video: muted autoplay when on screen, with a button for sound. Not downloaded until near view. */
export function RevealVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        if (!el.src) return;
        if (e.isIntersecting && !reduce) el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "200px", threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <figure className="relative mx-auto w-full max-w-[320px]">
      <div className="panel relative aspect-[9/16] overflow-hidden p-1">
        <div className="absolute inset-1 grid place-items-center bg-[linear-gradient(135deg,#1E1713,#2A1C12)]" aria-hidden>
          <span className="font-press text-[10px] tracking-widest text-[var(--w-muted)]">LOADING REVEAL…</span>
        </div>
        <video
          ref={ref}
          src={near ? src : undefined}
          className="relative h-full w-full object-cover"
          muted={muted}
          playsInline
          loop
          preload="none"
          aria-label={label}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
        />
        <div className="absolute inset-x-3 bottom-3 flex gap-2">
          <button
            type="button"
            className="btn btn-primary !min-h-[40px] flex-1 !px-3 !text-sm"
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              if (!near) setNear(true);
              setMuted((m) => !m);
              v.muted = !muted;
              v.play().catch(() => {});
            }}
          >
            {muted ? "Play with sound" : "Mute"}
          </button>
          <button
            type="button"
            className="btn btn-ghost !min-h-[40px] !px-3 !text-sm"
            aria-label={paused ? "Play video" : "Pause video"}
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              if (!near) setNear(true);
              if (v.paused) v.play().catch(() => {});
              else v.pause();
            }}
          >
            {paused ? "▶" : "❚❚"}
          </button>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-[var(--w-muted)]">{label}</figcaption>
    </figure>
  );
}
