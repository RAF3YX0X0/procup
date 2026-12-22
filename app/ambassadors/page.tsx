import type { Metadata } from "next";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Section, Divider } from "@/components/ui/Section";
import { Faq } from "@/components/ui/Faq";
import { Mark } from "@/components/brand/Mark";
import { ProCupWordmark } from "@/components/brand/Wordmarks";
import { PressureBar } from "@/components/brand/PressureBar";
import { LazyAmbassadorForm } from "@/components/forms/LazyAmbassadorForm";
import { FormEmbed } from "@/components/competition/FormEmbed";
import { Leaderboard } from "@/components/ambassadors/Leaderboard";
import { site } from "@/content/site";
import { rankEntries, type LeaderboardEntry } from "@/lib/ambassadors";
import { getAmbassadorCounts, supabaseConfigured } from "@/lib/supabase";

/** Rankings refresh at most once a minute. */
export const revalidate = 60;

async function loadRankings(): Promise<LeaderboardEntry[]> {
  if (!supabaseConfigured()) return [];
  try {
    return rankEntries(await getAmbassadorCounts());
  } catch (e) {
    console.error("[ambassadors] rankings failed", e);
    return [];
  }
}

export const metadata: Metadata = {
  title: "Brand Ambassadors",
  description:
    "Become a ProCUP 2027 Brand Ambassador: represent ProCUP at your college or university, get your own ambassador code, a certificate and shout-outs. Open to students across Pakistan, colleges first.",
  alternates: { canonical: "/ambassadors" },
  openGraph: { url: "/ambassadors" },
};

/** Pixel ID badge: the ambassador "item" you unlock. */
function AmbassadorBadge() {
  return (
    <div className="relative mx-auto hidden w-full max-w-[320px] rotate-2 transition-transform duration-300 hover:rotate-0 md:block" aria-hidden>
      <div className="mx-auto h-8 w-16 border-4 border-b-0 border-[var(--w-rule)]" />
      <div className="panel pixel-corners overflow-hidden">
        <PressureBar className="h-3 w-full" />
        <div className="p-5">
          <div className="flex items-center gap-3">
            <Mark src="/brand/procup-trophy.svg" size={44} />
            <ProCupWordmark className="text-3xl" />
          </div>
          <p className="mt-5 font-press text-[9px] tracking-widest text-[var(--w-acc2)]">BRAND AMBASSADOR · 2027</p>
          <div className="mt-3 grid grid-cols-[72px_1fr] gap-4">
            <div className="grid aspect-square place-items-center bg-black/40">
              <svg viewBox="0 0 8 8" className="pixelated h-3/4 w-3/4" shapeRendering="crispEdges">
                <rect x="2" y="1" width="4" height="3" fill="#F1C9A5" />
                <rect x="2" y="1" width="4" height="1" fill="#1B1412" />
                <rect x="3" y="2" width="1" height="1" fill="#15110E" />
                <rect x="5" y="2" width="1" height="1" fill="#15110E" />
                <rect x="1" y="5" width="6" height="3" fill="#FF6B1A" />
              </svg>
            </div>
            <div>
              <p className="font-pixel text-xl font-bold leading-tight">Your name</p>
              <p className="text-sm text-[var(--w-muted)]">Your college</p>
              <p className="mt-2 inline-block bg-black/40 px-2 py-1 font-press text-[9px] tracking-widest text-[var(--w-acc)]">CODE: PC-AB-UNI-01</p>
            </div>
          </div>
        </div>
        <div className="ground-strip" />
      </div>
    </div>
  );
}

export default async function AmbassadorsPage() {
  const a = site.ambassadors;
  const rankings = await loadRankings();
  const formUrl: string = a.formUrl;
  const embed = formUrl ? { name: "Brand Ambassador", url: formUrl, world: "obsidian" as const, mark: "/brand/procup-trophy.svg" } : null;

  return (
    <div data-world="obsidian">
      <WorldHero world="obsidian" backdrop={<Backdrop world="obsidian" height="70%" />} minH="min-h-[100svh]">
        <div className="container-x grid min-h-[100svh] content-start items-start gap-10 pb-16 pt-[calc(var(--nav-h)+72px)] lg:grid-cols-[1.3fr_1fr] lg:content-center lg:items-center lg:pt-[calc(var(--nav-h)+48px)]">
          <div>
            <p className="eyebrow">Join the crew</p>
            {/* Fixed line breaks: the heading is always three lines, so nothing shifts when the pixel font loads. */}
            <h1 className="h-display mt-3 text-[2.6rem] sm:text-7xl">
              <span className="block">Become a</span>
              <span className="block text-[var(--w-acc)]">Brand</span>
              <span className="block text-[var(--w-acc)]">Ambassador.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[var(--w-text)]/90">{a.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#apply" className="btn btn-primary">
                Apply now
              </a>
              <a href="#rankings" className="btn btn-ghost">
                See the rankings
              </a>
            </div>
          </div>
          <AmbassadorBadge />
        </div>
      </WorldHero>

      <Section id="what" eyebrow="The role" title="Carry ProCUP to your campus" lead={a.intro}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {a.duties.map((d, i) => (
            <li key={d} className="panel flex gap-4 p-5">
              <span className="font-pixel text-2xl font-bold text-[var(--w-acc)]">{String(i + 1).padStart(2, "0")}</span>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />

      <Section id="perks" eyebrow="Perks" title="What you unlock">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {a.perks.map((p, i) => (
            <li key={p.title} className="panel pixel-corners p-6">
              <PressureBar blocks={i + 3} className="h-3 w-24" />
              <h3 className="mt-4 font-pixel text-2xl font-bold">{p.title}</h3>
              <p className="mt-2 text-[var(--w-muted)]">{p.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />

      <Section id="how" eyebrow="How it works" title="Four steps">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {a.steps.map((s, i) => (
            <li key={s.title} className="panel relative p-6">
              <span className="grid h-12 w-12 place-items-center bg-[var(--w-acc)] font-pixel text-2xl font-bold text-black">{i + 1}</span>
              <h3 className="mt-4 font-pixel text-2xl font-bold">{s.title}</h3>
              <p className="mt-2 text-[var(--w-muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Divider />

      <Section
        id="rankings"
        eyebrow="Rankings"
        title="Ambassador leaderboard"
        lead={`Registrations with each ambassador's code, across Build Karo, Logic Lagao and Finovate. ${a.target} registrations unlocks a shield; the #1 ambassador wins a cash prize. Updates every minute.`}
      >
        <Leaderboard entries={rankings} target={a.target} />
      </Section>

      <Divider />

      <Section id="apply" eyebrow="Apply" title="Apply to be an ambassador" lead="Takes two minutes. We'll get back to you by email or WhatsApp.">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          {embed ? (
            <FormEmbed c={embed} />
          ) : (
            <div className="panel p-5 sm:p-8">
              <LazyAmbassadorForm />
            </div>
          )}
          <aside className="grid content-start gap-4">
            <div className="panel p-6">
              <p className="eyebrow">Questions?</p>
              <a href={`mailto:${site.email}`} className="mt-3 block break-all font-pixel text-xl hover:text-[var(--w-acc)]">
                {site.email}
              </a>
              <a href={`tel:${site.contact.partnerships.tel}`} className="mt-2 block font-pixel text-xl hover:text-[var(--w-acc)]">
                {site.contact.partnerships.phone}
              </a>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">FAQ</p>
              <div className="mt-4">
                <Faq items={a.faqs} />
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </div>
  );
}
