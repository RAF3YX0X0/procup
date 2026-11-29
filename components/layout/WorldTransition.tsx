"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { PressureBar } from "@/components/brand/PressureBar";
import { worlds, worldForPath } from "@/lib/worlds";

const COLS = 8;
const ROWS = 6;

function seeded(n: number) {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * World-entry loader: a wall of world-coloured blocks that breaks away block by block
 * with the world's loader line and the pressure bar. Runs on client navigation. Purely decorative: pointer-events none, hidden from AT.
 */
export function WorldTransition() {
  const pathname = usePathname() || "/";
  const w = worlds[worldForPath(pathname)];
  const [key, setKey] = useState<string | null>(null);
  const prevPath = useRef(pathname);

  // useLayoutEffect so the wall is up before the new page paints (no flash).
  useLayoutEffect(() => {
    // First load: the hero's own ignite animation is the entrance; no wall.
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setKey(pathname + Date.now());
    const t = setTimeout(() => setKey(null), 1100);
    return () => clearTimeout(t);
  }, [pathname]);

  if (!key) return null;
  const hold = 0.35;

  return (
    <div key={key} className="pointer-events-none fixed inset-0 z-[90]" aria-hidden data-world={w.id} style={{ background: "transparent" }}>
      <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const d = hold + seeded(i + 1) * 0.35;
          const tone = seeded(i + 50);
          return (
            <span
              key={i}
              className="block"
              style={{
                background: tone > 0.85 ? "var(--w-acc)" : tone > 0.5 ? "var(--w-panel)" : "var(--w-bg)",
                boxShadow: "inset -4px -4px 0 rgb(0 0 0 / .3), inset 4px 4px 0 rgb(255 255 255 / .04)",
                animation: `wt-break .28s ${d}s steps(4) both`,
              }}
            />
          );
        })}
      </div>
      {(
        <div className="absolute inset-0 grid place-items-center" style={{ animation: `wt-fade .2s ${hold + 0.05}s both` }}>
          <div className="text-center">
            <p className="font-press text-[10px] tracking-[0.25em] text-[var(--w-acc2)]">ENTERING</p>
            <p className="mt-2 font-pixel text-3xl font-bold text-[var(--w-text)] sm:text-4xl">{w.label}</p>
            <p className="mt-1 font-vt text-xl text-[var(--w-muted)]">{w.enter}…</p>
            <PressureBar className="mx-auto mt-4 h-3 w-48" animate />
          </div>
        </div>
      )}
    </div>
  );
}
