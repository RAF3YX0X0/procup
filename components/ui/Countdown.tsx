"use client";

import { useEffect, useState } from "react";
import { splitCountdown } from "@/lib/dates";

/** Live countdown. Renders "--" on the server to avoid hydration mismatch. */
export function Countdown({
  to,
  label,
  doneText = "Live now",
  size = "md",
}: {
  to: string;
  label: string;
  doneText?: string;
  size?: "sm" | "md" | "lg";
}) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const c = now === null ? null : splitCountdown(target - now);
  const cells = [
    { k: "days", l: "Days" },
    { k: "hours", l: "Hrs" },
    { k: "minutes", l: "Min" },
    { k: "seconds", l: "Sec" },
  ] as const;
  const num = size === "lg" ? "text-4xl sm:text-6xl" : size === "sm" ? "text-2xl" : "text-3xl sm:text-5xl";

  if (c?.done) {
    return (
      <p className="font-pixel text-3xl font-bold text-[var(--w-acc)]" role="status">
        {doneText}
      </p>
    );
  }

  return (
    <div role="timer" aria-label={label}>
      <p className="sr-only" aria-live="off">
        {c ? `${c.days} days, ${c.hours} hours and ${c.minutes} minutes remaining` : ""}
      </p>
      <ol className="flex gap-2 sm:gap-3" aria-hidden>
        {cells.map(({ k, l }) => (
          <li key={k} className="panel pixel-corners min-w-[64px] px-2 py-2 text-center sm:min-w-[84px] sm:px-3">
            <span className={`block font-pixel font-bold tabular-nums leading-none ${num}`}>{c ? String(c[k]).padStart(2, "0") : "--"}</span>
            <span className="mt-1 block font-press text-[8px] tracking-widest text-[var(--w-muted)]">{l.toUpperCase()}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
