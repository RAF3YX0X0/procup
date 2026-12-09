import Link from "next/link";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Mark } from "@/components/brand/Mark";
import { Prize } from "@/components/brand/Prize";
import { CompetitionWordmark } from "@/components/brand/Wordmarks";
import { Section, Divider } from "@/components/ui/Section";
import { Faq } from "@/components/ui/Faq";
import { RegisterSection } from "./RegisterSection";
import { BuildHotbar, CodeRain, Terminal, Ticker } from "./WorldHud";
import { JsonLd, competitionJsonLd } from "@/lib/jsonld";
import { competitions, site, type Competition } from "@/content/site";

const placeColors = { "1st": "#FFC233", "2nd": "#D9D0C3", "3rd": "#E0920F" } as Record<string, string>;
const podiumHeights = { "1st": "h-44", "2nd": "h-32", "3rd": "h-24" } as Record<string, string>;

export function CompetitionPage({ c }: { c: Competition }) {
  const others = competitions.filter((x) => x.id !== c.id);
  const podium = [c.prizes[1], c.prizes[0], c.prizes[2]];

  return (
    <div data-world={c.world}>
      <JsonLd data={competitionJsonLd(c)} />

      {/* ---------------- HERO ---------------- */}
      <WorldHero world={c.world} backdrop={<Backdrop world={c.world} height={c.world === "overworld" ? "78%" : "55%"} />} minH="min-h-[92svh]">
        {c.world === "netherite" && <CodeRain className="absolute inset-0 -z-[5] h-full w-full opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />}
        <div className="container-x grid min-h-[92svh] items-center gap-10 pb-20 pt-[calc(var(--nav-h)+40px)] lg:grid-cols-[1.2fr_1fr]">
          <div className={c.world === "overworld" ? "border-4 border-[#F7C948] bg-[rgb(6_19_17/.86)] p-5 shadow-[0_8px_0_rgb(0_0_0/.3)] sm:p-8" : ""}>
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 font-press text-[9px] tracking-widest text-[var(--w-text)]/80">
                <li>
                  <Link href="/#competitions" className="hover:text-[var(--w-acc)]">
                    WORLD MAP
                  </Link>
                </li>
                <li aria-hidden>›</li>
                <li aria-current="page" className="text-[var(--w-acc)]">
                  {c.worldName.toUpperCase()}
                </li>
              </ol>
            </nav>
            <div className="anim-ignite" style={{ animationDelay: ".15s" }}>
              <Mark src={c.mark} size={96} priority className="drop-shadow-[0_0_24px_var(--w-glow)]" />
            </div>
            <h1 className={`mt-5 anim-ignite-soft ${c.id === "finovate" ? "text-[clamp(2.4rem,9vw,5rem)] tracking-tight" : "text-[clamp(3.4rem,13vw,7.5rem)]"}`} style={{ animationDelay: ".3s" }}>
              <CompetitionWordmark id={c.id} />
            </h1>
            <p className="mt-3 font-pixel text-2xl font-medium text-[var(--w-text)]">
              {c.name} · <span className="text-[var(--w-acc)]">{c.type}</span>
            </p>
            <p className="mt-4 max-w-xl text-lg text-[var(--w-text)]/90">{c.tagline}</p>
            <dl className="mt-7 grid max-w-xl grid-cols-3 gap-2">
              <div className="panel p-3">
                <dt className="font-press text-[8px] tracking-widest text-[var(--w-muted)]">PRIZE POOL</dt>
                <dd className="mt-1 font-pixel text-lg font-bold leading-tight text-[var(--w-acc)] sm:text-2xl">
                  <Prize amount={c.prizePool} />
                </dd>
              </div>
              <div className="panel p-3">
                <dt className="font-press text-[8px] tracking-widest text-[var(--w-muted)]">TEAMS</dt>
                <dd className="mt-1 font-pixel text-lg font-bold sm:text-2xl">{c.teams}</dd>
              </div>
              <div className="panel p-3">
                <dt className="font-press text-[8px] tracking-widest text-[var(--w-muted)]">WHEN</dt>
                <dd className="mt-1 font-pixel text-base font-bold leading-tight sm:text-lg">{c.day}</dd>
              </div>
            </dl>
            {c.world === "builder" && (
              <div className="mt-7">
                <BuildHotbar />
              </div>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#register" className="btn btn-primary">
                Register your team
              </a>
              <a href="#format" className="btn btn-ghost">
                How it works
              </a>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            {c.world === "netherite" && <Terminal c={c} contestISO="2027-01-02T09:00:00+05:00" />}
          </div>
        </div>
      </WorldHero>

      {c.world === "overworld" && (
        <>
          <Ticker
            prize={{ label: "FINOVATE", amount: c.prizePool }}
            items={[`${c.teams} TEAMS`, "PAYMENTS", "SAVING", "LENDING", "FINANCIAL INCLUSION", site.event.datesShort, "REGISTRATIONS CLOSE 27 DEC"]}
          />
          <p className="container-x py-2 text-xs text-[var(--w-muted)]">
            Skyline: original voxel interpretations of I.I. Chundrigar Road landmarks (Pakistan Stock Exchange, State Bank of Pakistan, Habib Bank Plaza, MCB Tower, National Bank of Pakistan HQ). Stylised silhouettes only.
          </p>
        </>
      )}
      {c.world !== "overworld" && <Divider />}

      {/* ---------------- WHAT IT IS ---------------- */}
      <Section id="about" eyebrow={`What is ${c.name}?`} title={c.summary}>
        <div className="grid max-w-3xl gap-4 text-lg text-[var(--w-muted)]">
          {c.description.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      {/* ---------------- FORMAT ---------------- */}
      <Section id="format" eyebrow="Format" title="How it works" className="pt-0 sm:pt-0">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {c.format.map((f, i) => (
            <li key={f.label} className="panel pixel-corners p-5">
              <span className="grid h-10 w-10 place-items-center bg-[var(--w-acc)] font-pixel text-xl font-bold text-black">{i + 1}</span>
              <p className="mt-4 font-press text-[9px] tracking-widest text-[var(--w-muted)]">{f.label.toUpperCase()}</p>
              <p className="mt-1 font-pixel text-xl font-bold">{f.value}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />

      {/* ---------------- PRIZES ---------------- */}
      <Section id="prizes" eyebrow="Prizes" title={<Prize amount={c.prizePool} className="text-[var(--w-acc)]" />} lead={`Split across the top three ${c.name} teams.`}>
        <ol className="mx-auto grid max-w-2xl grid-cols-3 items-end gap-2 sm:gap-4" aria-label="Prize podium">
          {podium.map((p) => (
            <li key={p.place} className="text-center">
              <p className="font-pixel text-base font-bold sm:text-2xl">PKR {p.amount}</p>
              <div
                className={`mt-3 grid place-items-start justify-center pt-3 ${podiumHeights[p.place]}`}
                style={{ background: placeColors[p.place], boxShadow: "inset -6px -6px 0 rgb(0 0 0 / .25), inset 6px 6px 0 rgb(255 255 255 / .3)" }}
              >
                <span className="font-pixel text-3xl font-bold text-black sm:text-5xl">{p.place}</span>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Divider />

      {/* ---------------- ELIGIBILITY + DETAILS ---------------- */}
      <Section id="eligibility" eyebrow="Who & how many" title="Teams & eligibility">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <dl className="grid grid-cols-2 gap-3">
            {[
              ["Teams", String(c.teams)],
              ["Team size", c.teamSize === "TBC" ? "To be confirmed" : c.teamSize],
              ["Fee", c.fee],
              ["Registrations close", site.event.registrationClosesLabel],
            ].map(([k, v]) => (
              <div key={k} className="panel p-4">
                <dt className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">{k.toUpperCase()}</dt>
                <dd className="mt-2 font-pixel text-xl font-bold">
                  {v}
                  {k === "Fee" && !c.feeConfirmed && <span className="chip ml-2 align-middle">to confirm</span>}
                </dd>
              </div>
            ))}
          </dl>
          <ul className="grid gap-2">
            {c.eligibility.map((e) => (
              <li key={e} className="panel flex items-center gap-3 p-4">
                <span className="block h-3 w-3 shrink-0 bg-[var(--w-acc)]" aria-hidden />
                {e}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Divider />

      {/* ---------------- RULES + TIMELINE ---------------- */}
      <Section id="rules" eyebrow="Rules & timeline" title="Know the rules">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <ol className="grid gap-2">
              {c.rules.map((r, i) => (
                <li key={r} className="panel flex gap-4 p-4">
                  <span className="font-pixel text-xl font-bold text-[var(--w-acc)]">{String(i + 1).padStart(2, "0")}</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-l-4 border-[var(--w-acc2)] pl-4 text-sm text-[var(--w-muted)]">{c.rulesNote}</p>
          </div>
          <ol className="relative grid gap-4 border-l-4 border-[var(--w-rule)] pl-6">
            {c.timeline.map((t) => (
              <li key={t.time + t.title} className="relative">
                <span className="absolute -left-[34px] top-1 block h-4 w-4 bg-[var(--w-acc)]" aria-hidden />
                <p className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">{t.time.toUpperCase()}</p>
                <p className="mt-1 font-pixel text-xl font-bold">{t.title}</p>
                {t.detail && <p className="text-sm text-[var(--w-muted)]">{t.detail}</p>}
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Divider />

      {/* ---------------- JUDGES ---------------- */}
      <Section id="judges" eyebrow="Judges & mentors" title={c.judges.label}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: c.judges.count }, (_, i) => (
            <li key={i} className="panel p-4 text-center">
              <div className="mx-auto grid aspect-square w-full max-w-[140px] place-items-center bg-black/40" aria-hidden>
                <svg viewBox="0 0 8 8" className="pixelated h-3/4 w-3/4" shapeRendering="crispEdges">
                  <rect x="2" y="1" width="4" height="3" fill="var(--w-rule)" />
                  <rect x="1" y="5" width="6" height="3" fill="var(--w-rule)" />
                  <rect x="3" y="2" width="2" height="1" fill="var(--w-acc)" />
                </svg>
              </div>
              <p className="mt-3 font-pixel text-lg font-bold">To be revealed</p>
              <p className="text-sm text-[var(--w-muted)]">Industry {i % 2 ? "mentor" : "judge"}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />

      {/* ---------------- FAQ ---------------- */}
      <Section id="faq" eyebrow="Questions" title={`${c.name} FAQ`}>
        <div className="max-w-3xl">
          <Faq items={[...c.faqs, ...site.faqs.slice(1, 3)]} />
        </div>
      </Section>

      <Divider />

      {/* ---------------- REGISTER ---------------- */}
      <Section id="register" eyebrow="Register" title={`Register for ${c.name}`} lead={`${c.teams} team slots. Open to all students and learners across Pakistan, colleges first.`}>
        <RegisterSection c={c} />
      </Section>

      {/* ---------------- OTHER WORLDS ---------------- */}
      <section aria-labelledby="other-worlds" className="pb-20">
        <div className="container-x">
          <h2 id="other-worlds" className="eyebrow mb-4">
            Other worlds
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {others.map((o) => (
              <li key={o.id}>
                <Link href={`/${o.id}`} data-world={o.world} className="panel flex items-center gap-4 p-4 transition-transform hover:-translate-y-1">
                  <Mark src={o.mark} size={44} />
                  <span>
                    <span className="block font-pixel text-xl font-bold">{o.name}</span>
                    <span className="text-sm text-[var(--w-muted)]">{o.type}</span>
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/gg-night" data-world="ggnight" className="panel flex items-center gap-4 p-4 transition-transform hover:-translate-y-1">
                <Mark src={site.ggNight.mark} size={44} />
                <span>
                  <span className="block font-pixel text-xl font-bold">GG Night</span>
                  <span className="text-sm text-[var(--w-muted)]">Coming soon</span>
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
