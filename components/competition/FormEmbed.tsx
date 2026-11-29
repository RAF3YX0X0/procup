"use client";

import { useEffect, useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { PressureBar } from "@/components/brand/PressureBar";
import type { Competition } from "@/content/site";

/**
 * The registration form, embedded inside a world-themed "terminal" frame so visitors
 * register without leaving the site. Shows a pixel loader until the form has loaded.
 */
export function FormEmbed({ c }: { c: Competition }) {
  const [loaded, setLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  // Mount the iframe after hydration so onLoad is always attached; never leave the loader up forever.
  useEffect(() => {
    setMounted(true);
    const t = window.setTimeout(() => setLoaded(true), 12000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="panel overflow-hidden" data-world={c.world}>
      <div className="flex items-center gap-3 border-b-2 border-[var(--w-rule)] bg-black/30 px-4 py-3">
        <Mark src={c.mark} size={28} />
        <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">
          REGISTRATION · <span className="text-[var(--w-acc)]">{c.name.toUpperCase()}</span>
        </p>
        <span className="ml-auto flex gap-1.5" aria-hidden>
          <span className="h-3 w-3 bg-[#E8382B]" />
          <span className="h-3 w-3 bg-[#FFC233]" />
          <span className="h-3 w-3 bg-[var(--w-acc)]" />
        </span>
      </div>
      <div className="ground-strip" aria-hidden />
      <div className="relative bg-[#F5F4F2] p-1 sm:p-3">
        {!loaded && (
          <div className="absolute inset-0 grid place-items-start justify-center bg-[var(--w-panel)] p-8 pt-24 text-center" aria-hidden>
            <div>
              <Mark src={c.mark} size={56} className="mx-auto animate-pulse" />
              <p className="mt-4 font-pixel text-2xl font-bold text-[var(--w-text)]">Loading the {c.name} form…</p>
              <PressureBar className="mx-auto mt-4 h-3 w-48" animate />
            </div>
          </div>
        )}
        {mounted ? (
        <iframe
          src={c.formUrl}
          title={`${c.name} registration form`}
          className="block h-[1600px] w-full border-0 bg-white sm:h-[1350px]"
          loading="lazy"
          allow="clipboard-write"
          onLoad={() => setLoaded(true)}
        />
        ) : (
          <div className="h-[1600px] w-full sm:h-[1350px]" />
        )}
      </div>
      <p className="border-t-2 border-[var(--w-rule)] px-4 py-3 text-sm text-[var(--w-muted)]">
        Fee: {c.fee}
        {c.feeConfirmed ? "" : " (to confirm)"} · You&apos;ll see a confirmation inside the form when it&apos;s submitted.
      </p>
    </div>
  );
}
