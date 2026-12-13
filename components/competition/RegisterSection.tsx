"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Countdown } from "@/components/ui/Countdown";
import { isRegistrationOpen } from "@/lib/dates";
import { site, type Competition } from "@/content/site";

// The form code (react-hook-form + zod) is split out and loaded when the section nears the viewport.
const RegistrationForm = dynamic(() => import("@/components/forms/RegistrationForm").then((m) => m.RegistrationForm), {
  loading: () => <FormSkeleton />,
});

function FormSkeleton() {
  return (
    <div className="panel grid min-h-[520px] place-items-center p-8 text-center" aria-hidden>
      <p className="font-pixel text-2xl font-bold text-[var(--w-muted)]">Loading the registration form…</p>
    </div>
  );
}

/**
 * Registration for one competition:
 *  - after 31 Dec 2026 → closed (checked in the browser, so cached static pages stay correct)
 *  - otherwise          → the website's own registration form; submissions go to Supabase
 */
export function RegisterSection({ c }: { c: Competition }) {
  const [open, setOpen] = useState<boolean>(true);
  const [near, setNear] = useState(false);
  const [spots, setSpots] = useState<{ remaining: number; max: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(isRegistrationOpen()), []);
  // Spots left (team caps live in the database). If the check fails, the form still shows and the API enforces the cap.
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/register?competition=${c.id}`, { cache: "no-store", signal: ctrl.signal })
      .then((r) => r.json())
      .then((d: { known?: boolean; remaining?: number; max?: number }) => {
        if (d.known && typeof d.remaining === "number" && typeof d.max === "number") setSpots({ remaining: d.remaining, max: d.max });
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [c.id]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "800px" });
    io.observe(el);
    const t = window.setTimeout(() => setNear(true), 5000);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  if (!open) {
    return (
      <div className="panel p-6 sm:p-8">
        <p className="eyebrow">Registrations closed</p>
        <p className="mt-2 font-pixel text-3xl font-bold">See you on the day.</p>
        <p className="mt-3 text-[var(--w-muted)]">
          Registrations for {c.name} closed on {site.event.registrationClosesLabel}. Questions? Email{" "}
          <a className="underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      </div>
    );
  }

  if (spots && spots.remaining <= 0) {
    return (
      <div className="panel p-6 sm:p-8">
        <p className="eyebrow">Registrations full</p>
        <p className="mt-2 font-pixel text-3xl font-bold">All {spots.max} team spots are taken.</p>
        <p className="mt-3 text-[var(--w-muted)]">
          {c.name} has reached its team limit. If a spot opens up we&apos;ll announce it on our socials. Questions? Email{" "}
          <a className="underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">REGISTRATION CLOSES IN</p>
          <div className="mt-2">
            <Countdown to={site.event.registrationClosesISO} label={`Time left to register for ${c.name}`} size="sm" doneText="Closed" />
          </div>
        </div>
        <p className="max-w-sm text-sm text-[var(--w-muted)]">
          One form per team · {c.teamSize} · {c.fee}. Registrations close {site.event.registrationClosesLabel}.
          {spots && (
            <strong className="mt-1 block text-[var(--w-text)]">
              {spots.remaining} of {spots.max} team spots left
            </strong>
          )}
        </p>
      </div>
      <div ref={ref}>{near ? <RegistrationForm c={c} /> : <FormSkeleton />}</div>
    </div>
  );
}
