import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { Prize } from "@/components/brand/Prize";
import { CompetitionWordmark } from "@/components/brand/Wordmarks";
import type { Competition } from "@/content/site";

/**
 * A competition as a portal into its world. On hover/focus the portal frame ignites
 * (world-coloured glow + swirl) and the mark rises.
 */
export function PortalCard({ c }: { c: Competition }) {
  return (
    <Link
      href={`/${c.id}`}
      data-world={c.world}
      className="portal-card group relative flex h-full flex-col overflow-hidden border-4 border-[#1E1530] p-1 transition-transform duration-200 hover:-translate-y-1 focus-visible:-translate-y-1"
      style={{ background: "#140E20" }}
    >
      <span className="portal-swirl pointer-events-none absolute opacity-30 transition-opacity duration-500 group-hover:opacity-90 group-focus-visible:opacity-90" aria-hidden />
      <span className="relative flex h-full flex-col bg-[color-mix(in_srgb,var(--w-bg)_92%,transparent)] p-5 sm:p-6">
        <span className="flex items-start justify-between gap-4">
          <Mark src={c.mark} size={72} className="transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-105" />
          <span className="chip">{c.worldName}</span>
        </span>
        <span className="mt-6 block">
          <span className="eyebrow block">{c.type}</span>
          <span role="heading" aria-level={3} className="mt-2 block text-4xl sm:text-5xl">
            <CompetitionWordmark id={c.id} />
          </span>
          <span className="mt-1 block font-pixel text-lg text-[var(--w-muted)]">{c.name}</span>
        </span>
        <span className="mt-4 block text-[var(--w-muted)]">{c.summary}</span>
        <span className="mt-6 grid grid-cols-2 gap-2 border-t-2 border-[var(--w-rule)] pt-4">
          <span>
            <span className="block font-press text-[8px] tracking-widest text-[var(--w-muted)]">PRIZE POOL</span>
            <Prize amount={c.prizePool} className="mt-1 font-pixel text-xl font-bold text-[var(--w-acc)] sm:text-2xl" />
          </span>
          <span>
            <span className="block font-press text-[8px] tracking-widest text-[var(--w-muted)]">TEAMS</span>
            <span className="mt-1 block font-pixel text-xl font-bold sm:text-2xl">{c.teams}</span>
          </span>
        </span>
        <span className="btn btn-primary mt-6 w-full">
          Enter world <span aria-hidden>→</span>
        </span>
      </span>
    </Link>
  );
}
