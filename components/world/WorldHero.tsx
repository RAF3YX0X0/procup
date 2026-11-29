"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { Lazy3D } from "./Lazy3D";
import type { WorldId } from "@/content/site";

/**
 * Full-bleed hero for a world: static pixel backdrop (server-rendered, passed in as `backdrop`)
 * with the 3D scene layered on top on capable devices.
 */
export function WorldHero({
  world,
  backdrop,
  children,
  className = "",
  minH = "min-h-[100svh]",
}: {
  world: WorldId;
  backdrop: ReactNode;
  children: ReactNode;
  className?: string;
  minH?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const onActive = useCallback((on: boolean) => {
    if (ref.current) ref.current.dataset.three = on ? "on" : "off";
  }, []);
  return (
    <section ref={ref} data-three="off" className={`world-hero relative isolate overflow-hidden ${minH} ${className}`}>
      <div className="absolute inset-0 -z-10">
        {backdrop}
        <Lazy3D world={world} onActive={onActive} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/.55),transparent_28%,transparent_60%,var(--w-bg))]" />
      </div>
      {children}
    </section>
  );
}
