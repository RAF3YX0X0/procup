"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { worldForPath } from "@/lib/worlds";

/**
 * Lenis smooth scrolling wired to GSAP ScrollTrigger, and keeps <html data-world> in sync on
 * client navigation. Lenis + GSAP are loaded after hydration so they never block first paint.
 * Skipped entirely for prefers-reduced-motion.
 */
export function SmoothScroll() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    document.documentElement.dataset.world = worldForPath(pathname);
  }, [pathname]);

  useEffect(() => {
    // Lenis only smooths wheel scrolling; touch devices keep native scroll (and skip the download).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    let destroy = () => {};
    let cancelled = false;
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    idle(async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ duration: 1.05, anchors: { offset: -80 }, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      (window as Window & { __lenis?: unknown }).__lenis = lenis;
      destroy = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    }, { timeout: 2000 });
    return () => {
      cancelled = true;
      destroy();
    };
  }, []);

  useEffect(() => {
    const lenis = (window as Window & { __lenis?: { scrollTo: (n: number, o?: object) => void } }).__lenis;
    if (!window.location.hash) lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
