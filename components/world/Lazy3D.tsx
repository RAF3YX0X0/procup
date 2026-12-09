"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { WorldId } from "@/content/site";

const WorldCanvas = dynamic(() => import("./three/WorldCanvas"), { ssr: false });

export const LITE_KEY = "procup:lite";

export function readLite() {
  try {
    return localStorage.getItem(LITE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Cheap checks: reduced motion, data saver, weak devices → never. (No GPU work here.) */
function capable(): boolean {
  if (typeof window === "undefined") return false;
  if (readLite()) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (nav.connection?.saveData) return false;
  if (nav.connection?.effectiveType && /2g|3g/.test(nav.connection.effectiveType)) return false;
  const mem = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  const small = window.innerWidth < 768;
  if (mem < 4 || cores < 4) return false;
  if (small && (mem < 6 || cores < 6)) return false;
  return true;
}

/** WebGL2 probe. Creating a GL context is expensive, so this runs only right before mounting. */
function hasWebGL2(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    (gl?.getExtension("WEBGL_lose_context") as { loseContext?: () => void } | null)?.loseContext?.();
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * Mounts the 3D world after the page is interactive:
 * desktop → shortly after load on idle; touch devices → after the first touch/scroll.
 * Keeps first paint and blocking time clean on phones.
 */
export function Lazy3D({ world, onActive }: { world: WorldId; onActive?: (on: boolean) => void }) {
  const [mount, setMount] = useState(false);
  // Bumped whenever Lite mode is toggled so the effect re-runs and re-checks capability.
  const [liteTick, setLiteTick] = useState(0);

  useEffect(() => {
    const onLite = () => setLiteTick((n) => n + 1);
    window.addEventListener("procup:lite", onLite);
    return () => window.removeEventListener("procup:lite", onLite);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!capable()) {
      setMount(false);
      onActive?.(false);
      return;
    }

    const events = ["pointermove", "touchstart", "scroll", "keydown"] as const;
    const cleanup = () => events.forEach((e) => window.removeEventListener(e, go));
    function go() {
      if (cancelled) return;
      cleanup();
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const start = () => !cancelled && hasWebGL2() && setMount(true);
      if (idle) idle(start, { timeout: 1500 });
      else setTimeout(start, 300);
    }
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    events.forEach((e) => window.addEventListener(e, go, { passive: true }));
    const timer = coarse ? undefined : window.setTimeout(go, 1800);
    return () => {
      cancelled = true;
      cleanup();
      if (timer) clearTimeout(timer);
    };
  }, [onActive, liteTick]);

  if (!mount) return null;
  return (
    <div className="absolute inset-0 animate-[wt-fade_1.2s_ease-out_reverse_both]">
      <WorldCanvas world={world} onReady={() => onActive?.(true)} />
    </div>
  );
}
