import type { Metadata } from "next";
import Image from "next/image";
import fs from "node:fs";
import path from "node:path";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Section, Divider } from "@/components/ui/Section";
import { TeamCard } from "@/components/about/TeamCard";
import { ProCupWordmark } from "@/components/brand/Wordmarks";
import { Prize } from "@/components/brand/Prize";
import { site, type Person } from "@/content/site";

export const metadata: Metadata = {
  title: "About us",
  description: "About ProCUP 2027, MAJU CodeCraft and Tekno Fest, and the team building it.",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about" },
};

/** Looks for /public/team/firstname-lastname.jpg; falls back to a pixel avatar. */
function photoFor(p: Person): string | undefined {
  if (p.photo) return p.photo;
  const slug = p.name
    .replace(/^(Ms|Mr|Mrs|Dr)\.?\s+/i, "")
    .toLowerCase()
    .replace(/[^a-z\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const f = `${slug}.${ext}`;
    if (fs.existsSync(path.join(process.cwd(), "public", "team", f))) return f;
  }
  return undefined;
}

export default function AboutPage() {
  return (
    <div data-world="obsidian">
      <WorldHero world="obsidian" backdrop={<Backdrop world="obsidian" height="70%" />} minH="min-h-[70svh]">
        <div className="container-x flex min-h-[70svh] flex-col justify-end pb-16 pt-[calc(var(--nav-h)+48px)]">
          <p className="eyebrow">About us</p>
          <h1 className="h-display mt-3 max-w-4xl text-5xl sm:text-7xl">
            The people behind <ProCupWordmark /> <span className="text-[var(--w-acc2)]">2027</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--w-text)]/90">{site.creditLine}.</p>
        </div>
      </WorldHero>

      <Section id="procup" eyebrow="About ProCUP" title="Code · Under · Pressure">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-4 text-lg text-[var(--w-muted)]">
            {site.aboutProcup.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-3">
            <li className="panel col-span-2 p-4">
              <span className="block font-press text-[8px] tracking-widest text-[var(--w-muted)]">PRIZE POOL</span>
              <Prize amount={site.event.prizePool} className="mt-1 font-pixel text-3xl font-bold text-[var(--w-acc2)]" />
            </li>
            {site.event.scale.map((s) => (
              <li key={s.label} className="panel p-4">
                <span className="block font-pixel text-3xl font-bold">{s.value}</span>
                <span className="text-sm text-[var(--w-muted)]">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Divider />

      <Section id="organisers" eyebrow="Organiser & co-partner" title="Who's running it">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="panel p-6 sm:p-8">
            <Image src="/logos/mcc-logo.png" alt="MAJU CodeCraft logo" width={88} height={88} className="h-[88px] w-[88px] rounded-full" />
            <h3 className="mt-5 font-pixel text-3xl font-bold">MAJU CodeCraft</h3>
            <p className="mt-3 text-[var(--w-muted)]">{site.organiser.about}</p>
            <Image src="/logos/maju-logo.png" alt="Mohammad Ali Jinnah University logo" width={56} height={56} className="mt-5 h-14 w-14 rounded-full bg-[#F5EEE6] p-1" />
          </article>
          <article className="panel p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <Image src="/logos/teknofest-logo.png" alt="Tekno Fest logo" width={88} height={88} className="h-[88px] w-[88px] object-contain" />
              <Image src="/logos/youth-intelligentsia-logo.png" alt="Youth Intelligentsia logo" width={88} height={76} className="h-[76px] w-auto object-contain" />
            </div>
            <h3 className="mt-5 font-pixel text-3xl font-bold">Tekno Fest</h3>
            <p className="mt-3 text-[var(--w-muted)]">{site.coPartner.about}</p>
          </article>
        </div>
      </Section>

      <Divider />

      <Section id="team" eyebrow="MAJU CodeCraft" title="The MCC team" lead="Hover (or tap) a block to mine it.">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {site.team.map((p) => (
            <li key={p.name}>
              <TeamCard name={p.name} role={p.role} photo={photoFor(p)} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="teknofest-team" eyebrow="Tekno Fest" title="The Tekno Fest team" lead="Full line-up coming soon.">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {site.teknoFestTeam.map((p, i) => (
            <li key={i}>
              <TeamCard name={p.name} role={p.role} photo={photoFor(p)} />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
