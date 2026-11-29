"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";

/**
 * Two-day schedule as a block-by-block timeline: each block drops into place
 * as it scrolls into view (GSAP ScrollTrigger). Fully visible without JS.
 */
export function ScheduleTimeline() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    const el = root.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        init();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    const init = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".sched-block").forEach((el) => {
          gsap.from(el, {
            y: -60,
            opacity: 0,
            duration: 0.5,
            ease: "back.out(2)",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
        gsap.from(".sched-rail", {
          scaleY: 0,
          transformOrigin: "top",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 70%", scrub: true },
        });
      }, root);
      ScrollTrigger.refresh();
    };
    return () => {
      cancelled = true;
      io.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={root} className="grid gap-12 md:grid-cols-2 md:gap-8">
      {site.schedule.map((d, di) => (
        <div key={d.day} className="relative">
          <div className="panel pixel-corners mb-6 flex items-center gap-4 p-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center bg-[var(--w-acc)] font-pixel text-2xl font-bold text-black">{di + 1}</span>
            <div>
              <p className="eyebrow">
                {d.day} · {d.date}
              </p>
              <h3 className="font-pixel text-2xl font-bold sm:text-3xl">{d.title}</h3>
            </div>
          </div>
          <ol className="relative ml-7 border-l-0 pl-8">
            <span className="sched-rail absolute bottom-2 left-0 top-2 w-1 bg-[var(--w-rule)]" aria-hidden>
              <span className="block h-full w-full" style={{ background: "linear-gradient(var(--w-acc2), var(--w-acc))" }} />
            </span>
            {d.items.map((it, i) => (
              <li key={it} className="sched-block relative mb-3">
                <span
                  className="absolute -left-[42px] top-1/2 block h-5 w-5 -translate-y-1/2"
                  style={{
                    background: i % 3 === 0 ? "var(--w-acc)" : i % 3 === 1 ? "var(--w-acc2)" : "#9B5CFF",
                    boxShadow: "inset -3px -3px 0 rgb(0 0 0 / .3), inset 3px 3px 0 rgb(255 255 255 / .3)",
                  }}
                  aria-hidden
                />
                <span className="panel block px-4 py-3 font-pixel text-lg font-medium">{it}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
