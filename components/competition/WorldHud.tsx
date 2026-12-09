"use client";

import { useEffect, useRef, useState } from "react";
import { splitCountdown } from "@/lib/dates";
import { Prize } from "@/components/brand/Prize";
import { site, type Competition } from "@/content/site";

/* ---------------- Logic Lagao: code rain ---------------- */
export function CodeRain({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glyphs = "01{}[]()<>=+-*/;:#&|!?ABCDEFxyzint i++ n log dp bfs dfs".split("");
    const size = 16;
    let cols = 0;
    let drops: number[] = [];
    const resize = () => {
      const r = c.getBoundingClientRect();
      c.width = Math.max(1, Math.floor(r.width / 2));
      c.height = Math.max(1, Math.floor(r.height / 2));
      cols = Math.ceil(c.width / (size / 2));
      drops = Array.from({ length: cols }, () => Math.random() * -50);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);
    let last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || t - last < 60) return;
      last = t;
      // fade previous glyphs to transparent so the world behind stays visible
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.font = `${size / 2}px monospace`;
      drops.forEach((y, i) => {
        const ch = glyphs[(Math.random() * glyphs.length) | 0];
        ctx.fillStyle = Math.random() > 0.92 ? "#21D4E0" : "#39FF9A";
        ctx.fillText(ch, i * (size / 2), y * (size / 2));
        drops[i] = y * (size / 2) > c.height && Math.random() > 0.97 ? 0 : y + 1;
      });
    };
    if (reduce) {
      ctx.fillStyle = "#39FF9A";
      ctx.font = `${size / 2}px monospace`;
      for (let i = 0; i < cols; i++) for (let j = 0; j < 20; j++) if (Math.random() > 0.85) ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * 8, j * 8);
    } else raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  return <canvas ref={ref} aria-hidden className={`pixelated ${className}`} />;
}

/* ---------------- Logic Lagao: terminal with contest clock ---------------- */
export function Terminal({ c, contestISO }: { c: Competition; contestISO: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const t = now ? splitCountdown(new Date(contestISO).getTime() - now) : null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="panel w-full max-w-md overflow-hidden font-mono text-sm shadow-[0_0_40px_-10px_#39FF9A]" style={{ background: "rgb(11 14 16 / .88)" }}>
      <div className="flex items-center gap-2 border-b-2 border-[var(--w-rule)] px-3 py-2">
        <span className="h-3 w-3 bg-[#E8382B]" aria-hidden />
        <span className="h-3 w-3 bg-[#FFC233]" aria-hidden />
        <span className="h-3 w-3 bg-[#39FF9A]" aria-hidden />
        <span className="ml-2 text-xs text-[var(--w-muted)]">logic-lagao@procup:~</span>
      </div>
      <div className="space-y-1 p-4 leading-relaxed">
        <p>
          <span className="text-[#21D4E0]">$</span> procup join --world netherite
        </p>
        <p className="text-[var(--w-muted)]">&gt; contest: {c.type.toLowerCase()}</p>
        <p className="text-[var(--w-muted)]">&gt; teams: {c.teams}</p>
        <p className="text-[var(--w-muted)]">
          &gt; prize_pool: <Prize amount={site.event.prizePool} className="text-[var(--w-acc)]" />
        </p>
        <p className="text-[var(--w-muted)]">&gt; when: {c.day}</p>
        <p className="pt-2 text-xs text-[var(--w-muted)]">CONTEST CLOCK</p>
        <p className="font-vt text-5xl leading-none text-[var(--w-acc)] tabular-nums" role="timer" aria-label="Time until Logic Lagao">
          {t ? (t.done ? "LIVE" : `${pad(t.days)}:${pad(t.hours)}:${pad(t.minutes)}:${pad(t.seconds)}`) : "--:--:--:--"}
        </p>
        <p className="text-xs text-[var(--w-muted)]">DD:HH:MM:SS</p>
        <p>
          <span className="text-[#21D4E0]">$</span> <span className="inline-block h-4 w-2 translate-y-0.5 animate-[twinkle_1s_steps(2)_infinite] bg-[var(--w-acc)]" aria-hidden />
        </p>
      </div>
    </div>
  );
}

/* ---------------- Finovate: ticker strip ---------------- */
export function Ticker({ items, prize }: { items: string[]; prize?: { label: string; amount: string } }) {
  const all: React.ReactNode[] = [
    ...(prize
      ? [
          <>
            {prize.label} <Prize amount={prize.amount} className="text-[#F7C948]" />
          </>,
        ]
      : []),
    ...items,
  ];
  const row = (k: string) => (
    <div key={k} className="flex shrink-0 items-center" aria-hidden={k === "b"}>
      {all.map((it, i) => (
        <span key={i} className="flex items-center gap-3 px-6 font-pixel text-lg font-bold whitespace-nowrap">
          <span className="text-[#2BD4B4]" aria-hidden>
            ▲
          </span>
          {it}
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden border-y-4 border-[#F7C948] bg-[#0C1E1B] py-3 text-[#EAF4EF]">
      <div className="flex w-max animate-[marquee_40s_linear_infinite] motion-reduce:animate-none">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}

/* ---------------- Build Karo: build hotbar ---------------- */
const stages = ["Brief", "Idea", "Model", "Build", "Ship", "Demo"];
export function BuildHotbar() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % stages.length), 1400);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="inline-flex flex-col items-start gap-2">
      <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">
        NOW PLACING: <span className="text-[var(--w-acc)]">{stages[active].toUpperCase()}</span>
      </p>
      <ol className="flex gap-1 bg-black/50 p-1" aria-label="Build Karo stages">
        {stages.map((s, i) => (
          <li
            key={s}
            className={`grid h-12 w-12 place-items-center border-2 text-[10px] font-bold transition-colors sm:h-14 sm:w-14 ${
              i === active ? "border-[#F2EDE4] bg-[#2ED47A] text-black" : i < active ? "border-[#34372E] bg-[#D9D0C3] text-black" : "border-[#34372E] bg-[#1A1C16] text-[var(--w-muted)]"
            }`}
          >
            <span className="font-pixel text-[11px] sm:text-xs">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
