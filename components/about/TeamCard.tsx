"use client";

import Image from "next/image";
import { useState } from "react";
import { PixelAvatar } from "./PixelAvatar";

/**
 * Team card: hover/focus/tap to "mine" it — crack stages appear, then it flips to show the role.
 */
export function TeamCard({ name, role, photo }: { name: string; role: string; photo?: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      className="team-card group relative block aspect-[3/4] w-full text-left [perspective:900px]"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={`${name}, ${role}`}
      data-flipped={flipped}
    >
      <span className="team-card-inner relative block h-full w-full transition-transform duration-500 [transform-style:preserve-3d]">
        {/* front */}
        <span className="panel absolute inset-0 flex flex-col overflow-hidden p-3 [backface-visibility:hidden]">
          <span className="relative block flex-1 overflow-hidden bg-black/40">
            {photo ? (
              <Image src={`/team/${photo}`} alt="" fill sizes="(max-width: 640px) 50vw, 240px" className="object-cover" />
            ) : (
              <PixelAvatar seed={name} className="h-full w-full" />
            )}
            <span className="team-crack pointer-events-none absolute inset-0" aria-hidden />
          </span>
          <span className="mt-3 block font-pixel text-lg font-bold leading-tight">{name}</span>
          <span className="block font-press text-[8px] tracking-widest text-[var(--w-muted)]" aria-hidden>
            <span className="[@media(hover:hover)]:hidden">TAP TO MINE</span>
            <span className="hidden [@media(hover:hover)]:inline">HOVER TO MINE</span>
          </span>
        </span>
        {/* back */}
        <span
          className="absolute inset-0 flex flex-col items-start justify-end p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{ background: "var(--w-acc)", boxShadow: "inset -6px -6px 0 rgb(0 0 0 / .25), inset 6px 6px 0 rgb(255 255 255 / .25)" }}
        >
          <span className="font-press text-[8px] tracking-widest text-black/70">ROLE</span>
          <span className="mt-1 block font-pixel text-2xl font-bold leading-tight text-black">{role}</span>
          <span className="mt-3 block text-sm font-medium text-black/80">{name}</span>
        </span>
      </span>
    </button>
  );
}
