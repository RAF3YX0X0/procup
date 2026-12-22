"use client";

import { useState } from "react";
import type { LeaderboardEntry } from "@/lib/ambassadors";

const PAGE_SIZE = 10;
const MEDALS = ["#FFC233", "#D9D9D9", "#E0A06A"]; // gold, silver, bronze

function Progress({ value, target }: { value: number; target: number }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  const done = value >= target;
  return (
    <div className="mt-2">
      <div className="h-2 w-full bg-black/40" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(value, target)} aria-label="Progress to the shield">
        <div className="h-full" style={{ width: `${pct}%`, background: done ? "var(--w-acc2)" : "var(--w-acc)" }} />
      </div>
      <p className="mt-1 text-xs text-[var(--w-muted)]">{done ? "Shield unlocked" : `${target - value} to the shield`}</p>
    </div>
  );
}

function Count({ n }: { n: number }) {
  return (
    <span className="whitespace-nowrap font-pixel text-2xl font-bold">
      {n} <span className="font-body text-xs font-normal text-[var(--w-muted)]">{n === 1 ? "team" : "teams"}</span>
    </span>
  );
}

function Row({ e, target }: { e: LeaderboardEntry; target: number }) {
  return (
    <li className="panel grid grid-cols-[3rem_1fr_auto] items-center gap-3 p-4">
      <span className="font-pixel text-2xl font-bold text-[var(--w-muted)]">#{e.rank}</span>
      <span className="min-w-0">
        <span className="block truncate font-bold">{e.name}</span>
        <span className="block truncate text-sm text-[var(--w-muted)]">{e.institution}</span>
      </span>
      <span className="text-right">
        <Count n={e.registrations} />
        {e.registrations >= target && <span className="block text-xs text-[var(--w-acc2)]">Shield unlocked</span>}
      </span>
    </li>
  );
}

export function Leaderboard({ entries, target }: { entries: LeaderboardEntry[]; target: number }) {
  const [page, setPage] = useState(0);

  if (!entries.length) {
    return (
      <div className="panel p-6 text-[var(--w-muted)]">
        Rankings appear here as teams register with ambassador codes. Apply below to get your code and get on the board.
      </div>
    );
  }

  const podium = entries.slice(0, 3);
  const nextSeven = entries.slice(3, 10);
  const rest = entries.slice(10);
  const pages = Math.max(1, Math.ceil(rest.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = rest.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);
  // Desktop podium order: 2nd, 1st, 3rd.
  const podiumOrder = [1, 0, 2].filter((i) => podium[i]);

  return (
    <div className="grid gap-10">
      <div>
        <h3 className="eyebrow mb-4">Top 3</h3>
        <ol className="grid items-end gap-3 sm:grid-cols-3">
          {podiumOrder.map((i) => {
            const e = podium[i];
            const color = MEDALS[Math.min(e.rank, 3) - 1];
            return (
              <li
                key={`${e.name}-${e.institution}`}
                className={`panel pixel-corners relative p-5 ${i === 0 ? "sm:pb-10 sm:pt-8" : ""} ${i === 0 ? "order-first sm:order-none" : ""}`}
                style={{ borderColor: color }}
              >
                <span className="grid h-12 w-12 place-items-center font-pixel text-2xl font-bold text-black" style={{ background: color }}>
                  {e.rank}
                </span>
                <p className="mt-4 font-pixel text-2xl font-bold leading-tight">{e.name}</p>
                <p className="text-sm text-[var(--w-muted)]">{e.institution}</p>
                <p className="mt-3">
                  <Count n={e.registrations} />
                </p>
                <Progress value={e.registrations} target={target} />
                {e.rank === 1 && e.registrations > 0 && (
                  <p className="mt-3 font-press text-[9px] tracking-widest text-[var(--w-acc2)]">IN LINE FOR THE CASH PRIZE</p>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {nextSeven.length > 0 && (
        <div>
          <h3 className="eyebrow mb-4">Ranks 4–10</h3>
          <ol className="grid gap-2">
            {nextSeven.map((e) => (
              <Row key={`${e.name}-${e.institution}`} e={e} target={target} />
            ))}
          </ol>
        </div>
      )}

      {rest.length > 0 && (
        <div>
          <h3 className="eyebrow mb-4">
            All ambassadors · ranks {shown[0]?.rank}–{shown[shown.length - 1]?.rank}
          </h3>
          <ol className="grid gap-2">
            {shown.map((e) => (
              <Row key={`${e.name}-${e.institution}`} e={e} target={target} />
            ))}
          </ol>
          {pages > 1 && (
            <nav className="mt-4 flex items-center justify-between gap-3" aria-label="Rankings pages">
              <button type="button" className="btn btn-ghost" disabled={current === 0} onClick={() => setPage(current - 1)}>
                ← Previous
              </button>
              <span className="text-sm text-[var(--w-muted)]">
                Page {current + 1} of {pages}
              </span>
              <button type="button" className="btn btn-ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
                Next →
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
