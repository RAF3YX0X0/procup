"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts up to the prize pool when scrolled into view.
 * Always renders "UP TO PKR <n>" with "UP TO" noticeably smaller (CLAUDE.md §1.4).
 * Server HTML contains the final number, so crawlers and no-JS visitors see the real value.
 */
export function PrizeCounter({ amount, className = "" }: { amount: string; className?: string }) {
  const target = Number(amount.replace(/[^0-9]/g, ""));
  const [value, setValue] = useState(target);
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || done.current) return;
        done.current = true;
        const start = performance.now();
        const dur = 1600;
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          setValue(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        setValue(0);
        requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target]);

  return (
    <span ref={ref} className={`inline-flex flex-wrap items-baseline justify-center gap-x-[0.3em] ${className}`}>
      <span className="font-press text-[0.3em] tracking-wider">UP TO</span>
      <span className="tabular-nums">PKR&nbsp;{value.toLocaleString("en-US")}</span>
    </span>
  );
}
