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
 *  - after 27 Dec 2026 → closed (checked in the browser, so cached static pages stay correct)
 *  - otherwise          → the website's own registration form; submissions go to the Google Sheet
 */
export function RegisterSection({ c }: { c: Competition }) {
  const [open, setOpen] = useState<boolean>(true);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(isRegistrationOpen()), []);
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
        </p>
      </div>
      <div ref={ref}>{near ? <RegistrationForm c={c} /> : <FormSkeleton />}</div>
    </div>
  );
}
