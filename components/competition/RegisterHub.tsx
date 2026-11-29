"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { Prize } from "@/components/brand/Prize";
import { CompetitionWordmark } from "@/components/brand/Wordmarks";
import { RegisterSection } from "./RegisterSection";
import { competitions, type CompetitionId } from "@/content/site";

/**
 * /register: pick a competition (tabs), and its form loads inline in that competition's world colours.
 * Deep links: /register#build-karo, #logic-lagao, #finovate.
 */
export function RegisterHub() {
  const [active, setActive] = useState<CompetitionId>(competitions[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.replace("#", "") as CompetitionId;
      if (competitions.some((c) => c.id === h)) setActive(h);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const select = (id: CompetitionId) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + competitions.length) % competitions.length;
    select(competitions[n].id);
    tabs.current[n]?.focus();
  };

  const c = competitions.find((x) => x.id === active)!;

  return (
    <div>
      <div role="tablist" aria-label="Choose a competition" className="grid gap-3 sm:grid-cols-3">
        {competitions.map((x, i) => {
          const on = x.id === active;
          return (
            <button
              key={x.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${x.id}`}
              aria-selected={on}
              aria-controls={`panel-${x.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => select(x.id)}
              onKeyDown={(e) => onKey(e, i)}
              data-world={x.world}
              className={`panel relative flex items-center gap-4 p-4 text-left transition-transform ${
                on ? "-translate-y-1 !border-[var(--w-acc)] shadow-[0_0_30px_-8px_var(--w-acc)]" : "opacity-80 hover:opacity-100"
              }`}
            >
              <Mark src={x.mark} size={48} />
              <span className="min-w-0">
                <span className="block text-3xl leading-none">
                  <CompetitionWordmark id={x.id} />
                </span>
                <span className="mt-1 block text-sm text-[var(--w-muted)]">
                  {x.type} · {x.teams} teams
                </span>
                <Prize amount={x.prizePool} className="mt-1 font-pixel text-lg font-bold text-[var(--w-acc)]" />
              </span>
              {on && <span className="absolute inset-x-0 bottom-0 h-1 bg-[var(--w-acc)]" aria-hidden />}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${c.id}`} aria-labelledby={`tab-${c.id}`} data-world={c.world} className="mt-8 bg-transparent">
        <h2 className="font-pixel text-3xl font-bold sm:text-4xl">
          Register for <span className="text-[var(--w-acc)]">{c.name}</span>
        </h2>
        <p className="mt-2 max-w-2xl text-[var(--w-muted)]">{c.summary}</p>
        <div className="mt-6">
          <RegisterSection key={c.id} c={c} />
        </div>
      </div>
    </div>
  );
}
