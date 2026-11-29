"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { ProCupWordmark } from "@/components/brand/Wordmarks";
import { PressureBar } from "@/components/brand/PressureBar";
import { LITE_KEY, readLite } from "@/components/world/Lazy3D";
import { routes, site } from "@/content/site";

export function Footer() {
  const pathname = usePathname() || "/";
  // CLAUDE.md §1.6 — no Tekno Fest name or logo on the GG Night page.
  const isGG = pathname.startsWith("/gg-night");
  const logos = isGG ? site.partners.organisers : [...site.partners.organisers, ...site.partners.coPartners];

  return (
    <footer className="relative mt-auto border-t-2 border-[var(--w-rule)] bg-[var(--w-panel)]">
      <div className="ground-strip" aria-hidden />
      <div className="container-x grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label="ProCUP 2027 home">
            <Mark src="/brand/procup-trophy.svg" size={44} />
            <ProCupWordmark className="text-4xl" year />
          </Link>
          <p className="mt-3 font-press text-[10px] tracking-[0.25em] text-[var(--w-muted)]">CODE · UNDER · PRESSURE</p>
          <p className="mt-5 max-w-sm text-sm text-[var(--w-muted)]">
            {site.event.datesLabel} · {site.event.venue}. Open to all students and learners across Pakistan, colleges first.
          </p>
          <ul className="mt-6 flex flex-wrap items-center gap-4" aria-label="Organisers and partners">
            {logos.map((l) => (
              <li key={l.name} className={`grid h-14 w-14 place-items-center overflow-hidden rounded-full ${l.plate ? "bg-[#F5EEE6] p-1" : "bg-white/5"}`}>
                <Image src={l.logo} alt={l.name} width={56} height={56} className="h-14 w-14 object-contain" />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Explore</p>
          <ul className="grid gap-2">
            {routes.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="hover:text-[var(--w-acc)]">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Contact</p>
          <a href={`mailto:${site.email}`} className="break-all underline decoration-[var(--w-acc)] decoration-2 underline-offset-4 hover:text-[var(--w-acc)]">
            {site.email}
          </a>
          <p className="mt-4 text-sm text-[var(--w-muted)]">
            Partnerships: {site.contact.partnerships.name}
            <br />
            <a href={`tel:${site.contact.partnerships.tel}`} className="hover:text-[var(--w-acc)]">
              {site.contact.partnerships.phone}
            </a>
          </p>
          <ul className="mt-4 flex gap-3 text-sm">
            {site.socials.map((s) =>
              s.url ? (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="chip hover:text-[var(--w-acc)]">
                    {s.name}
                  </a>
                </li>
              ) : (
                <li key={s.name} className="chip opacity-70">
                  {s.name} · soon
                </li>
              ),
            )}
          </ul>
          <LiteToggle />
        </div>
      </div>
      <div className="border-t-2 border-[var(--w-rule)]">
        <div className="container-x flex flex-col gap-3 py-5 text-sm text-[var(--w-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-pixel text-base text-[var(--w-text)]">{isGG ? "MAJU CodeCraft presents GG Night · ProCUP 2027" : site.creditLine}</p>
          <PressureBar className="h-3 w-40" />
        </div>
      </div>
    </footer>
  );
}

function LiteToggle() {
  const [lite, setLite] = useState(false);
  useEffect(() => setLite(readLite()), []);
  return (
    <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm">
      <input
        type="checkbox"
        className="h-5 w-5 accent-[var(--w-acc)]"
        checked={lite}
        onChange={(e) => {
          const v = e.target.checked;
          setLite(v);
          try {
            localStorage.setItem(LITE_KEY, v ? "1" : "0");
          } catch {}
          window.dispatchEvent(new Event("procup:lite"));
        }}
      />
      Lite mode (turn off 3D worlds)
    </label>
  );
}
