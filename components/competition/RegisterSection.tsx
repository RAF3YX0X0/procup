"use client";

import { useEffect, useState } from "react";
import { LazyNotifyForm } from "@/components/forms/LazyNotifyForm";
import { FormEmbed } from "./FormEmbed";
import { Countdown } from "@/components/ui/Countdown";
import { isRegistrationOpen } from "@/lib/dates";
import { site, type Competition } from "@/content/site";

/**
 * Registration for one competition:
 *  - after 27 Dec 2026 → closed (automatically, checked in the browser so static pages stay correct)
 *  - no form URL yet    → "Registrations open soon" + notify-me
 *  - otherwise          → the form embedded in a themed frame (visitors stay on the site)
 */
export function RegisterSection({ c }: { c: Competition }) {
  const [open, setOpen] = useState<boolean>(true);
  useEffect(() => setOpen(isRegistrationOpen()), []);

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

  if (!c.formUrl) {
    return (
      <div className="panel grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="eyebrow">Registrations open soon</p>
          <p className="mt-2 font-pixel text-3xl font-bold">The {c.name} form is almost ready.</p>
          <p className="mt-3 max-w-xl text-[var(--w-muted)]">Leave your email and we&apos;ll tell you the moment it opens. Registrations close {site.event.registrationClosesLabel}.</p>
          <div className="mt-6">
            <LazyNotifyForm topic={c.id} label="Notify me" successText={`We'll email you when ${c.name} registrations open.`} />
          </div>
        </div>
        <div>
          <p className="mb-2 font-press text-[9px] tracking-widest text-[var(--w-muted)]">REGISTRATION CLOSES IN</p>
          <Countdown to={site.event.registrationClosesISO} label={`Time left to register for ${c.name}`} size="sm" doneText="Closed" />
        </div>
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
          One form per team. Registrations close {site.event.registrationClosesLabel}.
        </p>
      </div>
      <FormEmbed c={c} />
    </div>
  );
}
