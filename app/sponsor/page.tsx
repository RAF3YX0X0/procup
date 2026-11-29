import type { Metadata } from "next";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Section, Divider } from "@/components/ui/Section";
import { SponsorForm } from "@/components/forms/SponsorForm";
import { PressureBar } from "@/components/brand/PressureBar";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Become a sponsor",
  description: "Partner with ProCUP 2027: reach ~500 builders and 1,500+ visitors, recruit top student talent and set a real problem track. Send a sponsorship enquiry.",
  alternates: { canonical: "/sponsor" },
  openGraph: { url: "/sponsor" },
};

export default function SponsorPage() {
  return (
    <div data-world="obsidian">
      <WorldHero world="obsidian" backdrop={<Backdrop world="obsidian" height="70%" />} minH="min-h-[70svh]">
        <div className="container-x flex min-h-[70svh] flex-col justify-end pb-16 pt-[calc(var(--nav-h)+48px)]">
          <p className="eyebrow">Sponsor ProCUP 2027</p>
          <h1 className="h-display mt-3 max-w-4xl text-5xl sm:text-7xl">
            Build with the next <span className="text-[var(--w-acc)]">500 builders.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--w-text)]/90">
            Two days, three competitions and GG Night at {site.event.venue}. Here is how your brand can be part of it.
          </p>
          <a href="#enquire" className="btn btn-primary mt-8 self-start">
            Send an enquiry
          </a>
        </div>
      </WorldHero>

      <Section id="audience" eyebrow="The audience" title="Who you'll reach">
        <ul className="grid gap-3 sm:grid-cols-3">
          {site.event.scale.map((s) => (
            <li key={s.label} className="panel pixel-corners p-6">
              <span className="block font-pixel text-5xl font-bold text-[var(--w-acc2)]">{s.value}</span>
              <span className="text-[var(--w-muted)]">{s.label}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-[var(--w-muted)]">Open to all students and learners across Pakistan, colleges first, then university students and self-taught learners.</p>
      </Section>

      <Divider />

      <Section id="why" eyebrow="Why sponsor" title="What you get">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {site.sponsor.why.map((w, i) => (
            <li key={w.title} className="panel p-6">
              <PressureBar blocks={i + 3} className="h-3 w-28" />
              <h3 className="mt-4 font-pixel text-2xl font-bold">{w.title}</h3>
              <p className="mt-2 text-[var(--w-muted)]">{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />

      <Section id="types" eyebrow="Partnership types" title="Ways to partner" lead="Every package is tailored. Tell us what you'd like and we'll send the details.">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="panel p-6">
            <h3 className="font-pixel text-2xl font-bold">Sponsorship tiers</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {site.sponsor.tiers.map((t) => (
                <li key={t} className="chip !text-[10px]">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel p-6">
            <h3 className="font-pixel text-2xl font-bold">Tracks & packages</h3>
            <ul className="mt-4 grid gap-2">
              {site.sponsor.tracks.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="block h-3 w-3 bg-[var(--w-acc)]" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel p-6">
            <h3 className="font-pixel text-2xl font-bold">In-kind</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {site.sponsor.inKind.map((t) => (
                <li key={t} className="chip !text-[9px]">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Divider />

      <Section id="enquire" eyebrow="Enquiry" title="Start the conversation">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="panel p-5 sm:p-8">
            <SponsorForm />
          </div>
          <aside className="grid content-start gap-4">
            <div className="panel p-6">
              <p className="eyebrow">Partnerships</p>
              <p className="mt-3 font-pixel text-2xl font-bold">{site.contact.partnerships.name}</p>
              <p className="text-[var(--w-muted)]">{site.contact.partnerships.role}</p>
              <a href={`tel:${site.contact.partnerships.tel}`} className="mt-3 block font-pixel text-xl hover:text-[var(--w-acc)]">
                {site.contact.partnerships.phone}
              </a>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Email</p>
              <a href={`mailto:${site.email}`} className="mt-3 block break-all font-pixel text-xl hover:text-[var(--w-acc)]">
                {site.email}
              </a>
            </div>
          </aside>
        </div>
      </Section>
    </div>
  );
}
