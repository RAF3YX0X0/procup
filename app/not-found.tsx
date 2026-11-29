import Link from "next/link";
import { Mark } from "@/components/brand/Mark";

function seeded(n: number) {
  const s = Math.sin(n * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const blockColors = ["#1A1328", "#2A1F40", "#7B3FD0", "#221935", "#FF6B1A"];

export default function NotFound() {
  return (
    <div data-world="obsidian" className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_30%,#2A1640,#0A0710_60%,#000)]" aria-hidden />
      <div className="absolute inset-0 -z-10" aria-hidden>
        {Array.from({ length: 22 }, (_, i) => {
          const size = 14 + Math.round(seeded(i) * 30);
          return (
            <span
              key={i}
              className="absolute top-0 block"
              style={
                {
                  left: `${seeded(i + 3) * 100}%`,
                  width: size,
                  height: size,
                  background: blockColors[i % blockColors.length],
                  boxShadow: "inset -4px -4px 0 rgb(0 0 0 / .35), inset 3px 3px 0 rgb(255 255 255 / .12)",
                  "--rot": `${(seeded(i + 9) - 0.5) * 540}deg`,
                  animation: `fall-void ${5 + seeded(i + 5) * 6}s ${seeded(i + 7) * -10}s linear infinite`,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
      <div className="container-x py-32 text-center">
        <Mark src="/brand/procup-trophy-mono.svg" size={72} className="mx-auto opacity-80" />
        <p className="mt-6 font-press text-xs tracking-[0.3em] text-[var(--w-acc2)]">ERROR 404</p>
        <h1 className="h-display mt-4 text-5xl sm:text-7xl">You fell into the void</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-[var(--w-muted)]">This block doesn&apos;t exist (yet). Respawn at the portal and pick a world.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary">
            Respawn
          </Link>
          <Link href="/#competitions" className="btn btn-ghost">
            World map
          </Link>
        </div>
      </div>
    </div>
  );
}
