import Image from "next/image";
import Link from "next/link";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Mark } from "@/components/brand/Mark";
import { ProCupWordmark, GGNightWordmark } from "@/components/brand/Wordmarks";
import { Prize } from "@/components/brand/Prize";
import { PressureBar } from "@/components/brand/PressureBar";
import { Countdown } from "@/components/ui/Countdown";
import { PrizeCounter } from "@/components/ui/PrizeCounter";
import { Section, Divider } from "@/components/ui/Section";
import { Faq } from "@/components/ui/Faq";
import { PortalCard } from "@/components/home/PortalCard";
import { ScheduleTimeline } from "@/components/home/ScheduleTimeline";
import { RevealVideo } from "@/components/home/RevealVideo";
import { JsonLd, eventJsonLd } from "@/lib/jsonld";
import { competitions, site } from "@/content/site";

export default function HomePage() {
  return (
    <div data-world="obsidian">
      <JsonLd data={eventJsonLd()} />

      {/* ---------------- HERO ---------------- */}
      <WorldHero world="obsidian" backdrop={<Backdrop world="obsidian" height="58%" />}>
        <div className="container-x flex min-h-[100svh] flex-col items-center justify-center pb-24 pt-[calc(var(--nav-h)+32px)] text-center">
          <div className="anim-ignite" style={{ animationDelay: ".35s" }}>
            <Mark src="/brand/procup-trophy.svg" alt="" size={112} priority className="mx-auto drop-shadow-[0_0_30px_rgba(255,194,51,.45)] sm:h-[140px] sm:w-[140px]" />
          </div>
          <h1 className="mt-4 anim-ignite-soft" style={{ animationDelay: ".55s" }}>
            <ProCupWordmark className="text-[clamp(4.2rem,17vw,10rem)]" />{" "}
            <span className="block font-pixel text-[clamp(2.2rem,8vw,4.5rem)] font-bold leading-none text-[var(--w-acc2)]">2027</span>
          </h1>
          <p className="mt-5 font-press text-[11px] tracking-[0.32em] text-[var(--w-text)] sm:text-sm">CODE · UNDER · PRESSURE</p>
          <p className="mt-5 max-w-xl text-base text-[var(--w-text)]/90 sm:text-lg">
            <strong className="font-pixel text-xl font-bold text-[var(--w-acc2)]">{site.event.datesLabel}</strong>
            <br />
            {site.event.venue} · {site.event.hours}
          </p>
          <div className="mt-7">
            <Countdown to={site.event.startISO} label="Countdown to ProCUP 2027, 1 January 2027 9:00 AM PKT" doneText="ProCUP 2027 is live" />
          </div>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/register" className="btn btn-primary">
              Register now
            </Link>
            <Link href="/sponsor" className="btn btn-ghost">
              Become a sponsor
            </Link>
          </div>
          <p className="mt-6 text-sm text-[var(--w-muted)]">Registrations close {site.event.registrationClosesLabel}</p>
        </div>
      </WorldHero>

      {/* ---------------- PRIZE POOL ---------------- */}
      <section aria-labelledby="prize-title" className="relative overflow-hidden py-16 sm:py-24">
        <div className="pixel-grid-bg absolute inset-0 -z-10" aria-hidden />
        <div className="container-x text-center">
          <p id="prize-title" className="eyebrow">
            Total prize pool
          </p>
          <p className="mt-4 font-pixel font-bold leading-none text-[var(--w-acc2)] [text-shadow:0_4px_0_#8a3a10] text-[clamp(2.6rem,10vw,7rem)]">
            <PrizeCounter amount={site.event.prizePool} />
          </p>
          <PressureBar className="mx-auto mt-8 h-5 w-full max-w-xl" />
          <div className="mx-auto mt-10 max-w-5xl text-left">
            <h3 className="text-center font-pixel text-2xl font-bold">Prize distribution</h3>
            <ul className="mt-4 grid gap-3 md:grid-cols-3">
              {competitions.map((c) => (
                <li key={c.id} data-world={c.world} className="panel pixel-corners p-4">
                  <p className="font-pixel text-xl font-bold text-[var(--w-acc)]">{c.name}</p>
                  <p className="mt-1 font-pixel text-lg font-bold">
                    <Prize amount={c.prizePool} />
                  </p>
                  <dl className="mt-3 grid gap-1 border-t-2 border-[var(--w-rule)] pt-3">
                    {c.prizes.map((p) => (
                      <div key={p.place} className="flex justify-between font-pixel text-lg">
                        <dt className="text-[var(--w-muted)]">{p.place}</dt>
                        <dd className="font-bold">PKR {p.amount}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            {site.event.scale.map((s) => (
              <li key={s.label} className="panel pixel-corners p-4">
                <span className="block font-pixel text-4xl font-bold">{s.value}</span>
                <span className="text-sm text-[var(--w-muted)]">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Divider />

      {/* ---------------- COMPETITIONS ---------------- */}
      <Section
        id="competitions"
        eyebrow="Choose your world"
        title={
          <>
            Three portals. <span className="text-[var(--w-acc)]">One cup.</span>
          </>
        }
        lead="Every competition is its own world. Step through a portal to see the format, prizes and registration form."
      >
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {competitions.map((c) => (
            <li key={c.id}>
              <PortalCard c={c} />
            </li>
          ))}
        </ul>
        <Link
          href="/gg-night"
          data-world="ggnight"
          className="group mt-6 flex flex-col items-start gap-5 overflow-hidden border-4 border-[#2C2546] p-5 sm:flex-row sm:items-center sm:p-6"
          style={{ background: "linear-gradient(120deg,#07060C,#1A1238)" }}
        >
          <Mark src={site.ggNight.mark} size={64} className="transition-transform group-hover:-translate-y-1" />
          <span className="flex-1">
            <span className="eyebrow block">{site.ggNight.type} · Coming soon</span>
            <span role="heading" aria-level={3} className="mt-2 block text-5xl">
              <GGNightWordmark />
            </span>
            <span className="mt-2 block text-[var(--w-muted)]">{site.ggNight.summary}</span>
          </span>
          <span className="btn btn-primary">Peek inside →</span>
        </Link>
      </Section>

      <Divider />

      {/* ---------------- SCHEDULE ---------------- */}
      <Section id="schedule" eyebrow="Two days · 8 AM – 6 PM" title="The schedule" lead="No overnight stay. Two days of building, solving and showing what you made.">
        <ScheduleTimeline />
      </Section>

      <Divider />

      {/* ---------------- PARTNERS ---------------- */}
      <Section id="partners" eyebrow="Partners" title={site.creditLine}>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="panel p-6">
              <p className="eyebrow">Organised by</p>
              <ul className="mt-4 flex flex-wrap items-center gap-6">
                {site.partners.organisers.map((p) => (
                  <li key={p.name} className="flex items-center gap-3">
                    <Image src={p.logo} alt={p.name} width={72} height={72} className={`h-[72px] w-[72px] rounded-full object-contain ${p.plate ? "bg-[#F5EEE6] p-1.5" : ""}`} />
                    <span className="font-pixel text-lg font-bold">{p.name}</span>
                  </li>
                ))}
              </ul>
              <p className="eyebrow mt-8">Official co-partner</p>
              <ul className="mt-4 flex flex-wrap items-center gap-6">
                {site.partners.coPartners.map((p) => (
                  <li key={p.name} className="flex items-center gap-3">
                    <Image src={p.logo} alt={p.name} width={72} height={72} className="h-[72px] w-[72px] object-contain" />
                    <span className="font-pixel text-lg font-bold">{p.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            <h3 className="mt-10 font-pixel text-3xl font-bold">Sponsors</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {site.partners.sponsorSlots.map((s) => (
                <li key={s.tier} className={s.tier.startsWith("Title") ? "col-span-2 sm:col-span-3 lg:col-span-4" : ""}>
                  <Link
                    href="/sponsor"
                    className="flex h-full min-h-[110px] flex-col items-center justify-center gap-1 border-2 border-dashed border-[var(--w-rule)] p-4 text-center transition-colors hover:border-[var(--w-acc)] hover:bg-white/5"
                  >
                    <span className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">{s.tier.toUpperCase()}</span>
                    <span className="font-pixel text-lg text-[var(--w-muted)]">{s.name || "Your logo here"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <RevealVideo src={site.partners.revealVideo} label="Co-partner reveal" />
        </div>
      </Section>

      <Divider />

      {/* ---------------- WHO CAN JOIN + KEY DATES ---------------- */}
      <Section id="join" eyebrow={site.whoCanJoin.title} title={site.whoCanJoin.lead}>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <ul className="grid gap-3">
              {site.whoCanJoin.groups.map((g, i) => (
                <li key={g.title} className="panel flex gap-4 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center font-pixel text-xl font-bold text-black" style={{ background: ["#FFC233", "#FF8320", "#E8382B"][i] }}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-pixel text-xl font-bold">{g.title}</span>
                    <span className="text-[var(--w-muted)]">{g.text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-l-4 border-[var(--w-acc)] pl-4 text-[var(--w-muted)]">{site.whoCanJoin.bring}</p>
          </div>
          <div>
            <h3 className="font-pixel text-3xl font-bold">Key dates</h3>
            <ol className="mt-5 grid gap-3">
              {site.keyDates.map((d) => (
                <li key={d.date} className="panel grid grid-cols-[120px_1fr] items-center gap-4 p-4 sm:grid-cols-[150px_1fr]">
                  <span className="font-pixel text-xl font-bold text-[var(--w-acc)]">{d.date}</span>
                  <span>
                    <span className="block font-medium">{d.title}</span>
                    <span className="text-sm text-[var(--w-muted)]">{d.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Divider />

      {/* ---------------- FAQ ---------------- */}
      <Section id="faq" eyebrow="Questions" title="FAQ">
        <div className="max-w-3xl">
          <Faq items={site.faqs} />
        </div>
      </Section>

      {/* ---------------- SPONSOR CTA ---------------- */}
      <section className="relative overflow-hidden py-16">
        <div className="container-x">
          <div className="panel relative flex flex-col items-start gap-6 overflow-hidden p-8 sm:p-12 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="eyebrow">Partner with ProCUP</p>
              <h2 className="h-display mt-3 text-4xl sm:text-5xl">Put your problem in front of 500 builders.</h2>
              <p className="mt-3 text-[var(--w-muted)]">
                Title, track and in-kind partnerships for ProCUP 2027. A prize pool of <Prize amount={site.event.prizePool} className="font-bold text-[var(--w-acc2)]" />.
              </p>
            </div>
            <Link href="/sponsor" className="btn btn-primary">
              Become a sponsor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
