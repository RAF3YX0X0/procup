import type { Metadata } from "next";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "@/components/forms/ContactForm";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact the ProCUP 2027 team at ${site.email}. MAJU Campus, Karachi.`,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact" },
};

export default function ContactPage() {
  return (
    <div data-world="obsidian">
      <WorldHero world="obsidian" backdrop={<Backdrop world="obsidian" height="70%" />} minH="min-h-[60svh]">
        <div className="container-x flex min-h-[60svh] flex-col justify-end pb-14 pt-[calc(var(--nav-h)+48px)]">
          <p className="eyebrow">Contact</p>
          <h1 className="h-display mt-3 text-5xl sm:text-7xl">Send a signal.</h1>
          <p className="mt-4 max-w-xl text-lg text-[var(--w-text)]/90">Questions about competitions, registration or partnerships? We reply from {site.email}.</p>
        </div>
      </WorldHero>

      <Section id="reach" className="pt-10 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div className="grid content-start gap-4">
            <div className="panel p-6">
              <p className="eyebrow">Email</p>
              <a href={`mailto:${site.email}`} className="mt-3 block break-all font-pixel text-2xl font-bold hover:text-[var(--w-acc)]">
                {site.email}
              </a>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Partnerships</p>
              <p className="mt-3 font-pixel text-2xl font-bold">{site.contact.partnerships.name}</p>
              <p className="text-[var(--w-muted)]">{site.contact.partnerships.role}</p>
              <a href={`tel:${site.contact.partnerships.tel}`} className="mt-2 block font-pixel text-xl hover:text-[var(--w-acc)]">
                {site.contact.partnerships.phone}
              </a>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Venue</p>
              <address className="mt-3 not-italic">
                <span className="block font-pixel text-xl font-bold">{site.event.venueFull}</span>
                <span className="text-[var(--w-muted)]">{site.contact.address}</span>
              </address>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Socials</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {site.socials.map((s) =>
                  s.url ? (
                    <li key={s.name}>
                      <a className="chip hover:text-[var(--w-acc)]" href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.name} · {s.handle}
                      </a>
                    </li>
                  ) : (
                    <li key={s.name} className="chip opacity-80">
                      {s.name} · coming soon
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
          <div className="panel p-5 sm:p-8">
            <h2 className="font-pixel text-3xl font-bold">Write to us</h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
        <div className="mt-8">
          <MapEmbed query={site.contact.mapQuery} title={`Map: ${site.event.venueFull}`} />
        </div>
      </Section>
    </div>
  );
}
