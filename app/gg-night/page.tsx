import type { Metadata } from "next";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { GGNightWordmark } from "@/components/brand/Wordmarks";
import { Mark } from "@/components/brand/Mark";
import { Countdown } from "@/components/ui/Countdown";
import { LazyNotifyForm } from "@/components/forms/LazyNotifyForm";
import { site } from "@/content/site";

// CLAUDE.md §1.6 — GG Night: no Tekno Fest name or logo anywhere on this page (footer handles its own logos).
export const metadata: Metadata = {
  title: "GG Night · Coming soon",
  description: "GG Night: concert, closing ceremony and awards for ProCUP 2027. Saturday 2 January 2027, evening, MAJU Campus, Karachi. Coming soon.",
  alternates: { canonical: "/gg-night" },
  openGraph: { url: "/gg-night", title: "GG Night · ProCUP 2027", description: "Concert, closing ceremony and awards. Sat 2 Jan 2027, evening." },
};

export default function GGNightPage() {
  const gg = site.ggNight;
  return (
    <div data-world="ggnight">
      <WorldHero world="ggnight" backdrop={<Backdrop world="ggnight" height="34%" />}>
        <div className="container-x flex min-h-[100svh] flex-col items-center justify-center pb-20 pt-[calc(var(--nav-h)+40px)] text-center">
          <div className="anim-ignite" style={{ animationDelay: ".2s" }}>
            <Mark src={gg.mark} size={96} priority className="mx-auto drop-shadow-[0_0_30px_rgba(185,131,255,.6)]" />
          </div>
          <h1 className="mt-6 text-[clamp(6rem,30vw,14rem)] anim-ignite-soft" style={{ animationDelay: ".4s" }}>
            <GGNightWordmark />
          </h1>
          <p className="mt-2 font-pixel text-xl text-[var(--w-text)]">GG Night · {gg.type}</p>
          <p className="mt-6 inline-block border-4 border-[var(--w-acc)] px-5 py-3 font-press text-sm tracking-[0.3em] text-[var(--w-acc2)] shadow-[0_0_30px_-4px_var(--w-acc)] sm:text-base">
            COMING SOON
          </p>
          <p className="mt-6 max-w-lg text-lg text-[var(--w-text)]/90">{gg.summary}</p>
          <p className="mt-2 font-pixel text-xl text-[var(--w-acc2)]">{gg.dateLabel}</p>
          <div className="mt-8">
            <Countdown to={gg.startISO} label="Countdown to GG Night, Saturday 2 January 2027 evening" doneText="GG Night is live" />
          </div>
          <div className="mt-10 w-full max-w-md text-left">
            <LazyNotifyForm topic="gg-night" label="Notify me" successText="We'll email you when GG Night passes and line-up drop." />
          </div>
          <p className="mt-4 text-sm text-[var(--w-muted)]">{gg.passes}</p>
        </div>
      </WorldHero>
    </div>
  );
}
