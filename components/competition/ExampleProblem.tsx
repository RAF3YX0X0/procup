"use client";

import { useState } from "react";
import type { ExampleProblem as Example } from "@/content/site";

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">{children}</p>;
}

function Block({ children }: { children: string }) {
  return <pre className="overflow-x-auto border-2 border-[var(--w-rule)] bg-black/50 p-4 font-mono text-sm leading-relaxed [font-variant-ligatures:none]">{children}</pre>;
}

/** Example question: statement, I/O, samples, optional dataset, and solutions with language tabs. */
export function ExampleProblem({ ex }: { ex: Example }) {
  const [lang, setLang] = useState(0);
  const [copied, setCopied] = useState(false);
  const sol = ex.solutions[lang];

  async function copy() {
    try {
      await navigator.clipboard.writeText(sol.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* problem */}
      <article className="panel grid min-w-0 content-start gap-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-pixel text-3xl font-bold">{ex.title}</h3>
          {ex.source && <span className="chip">{ex.source}</span>}
        </div>
        <div className="grid gap-3 text-[var(--w-text)]/90">
          {ex.statement.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {ex.conditions && (
            <ol className="grid gap-2">
              {ex.conditions.map((c, i) => (
                <li key={c} className="flex gap-3">
                  <span className="font-pixel text-xl font-bold text-[var(--w-acc)]">{i + 1}</span>
                  <span>{c}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          <Label>INPUT</Label>
          <p className="mt-1 text-[var(--w-muted)]">{ex.input}</p>
        </div>
        <div>
          <Label>OUTPUT</Label>
          <p className="mt-1 text-[var(--w-muted)]">{ex.output}</p>
        </div>
        {ex.samples?.map((s, i) => (
          <div key={i} className={`grid gap-3 ${s.input !== undefined ? "sm:grid-cols-2" : ""}`}>
            {s.input !== undefined && (
              <div>
                <Label>SAMPLE INPUT</Label>
                <div className="mt-1">
                  <Block>{s.input}</Block>
                </div>
              </div>
            )}
            <div>
              <Label>{ex.dataset ? "OUTPUT FOR THE DATASET" : "SAMPLE OUTPUT"}</Label>
              <div className="mt-1">
                <Block>{s.output}</Block>
              </div>
            </div>
          </div>
        ))}
        {ex.note && (
          <p className="border-l-4 border-[var(--w-acc2)] pl-4 text-sm text-[var(--w-muted)]">
            <strong className="text-[var(--w-text)]">Note: </strong>
            {ex.note}
          </p>
        )}
      </article>

      {/* dataset + solution */}
      <div className="grid min-w-0 content-start gap-6">
        {ex.dataset && (
          <div className="panel min-w-0 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Label>DATASET · {ex.dataset.file.split("/").pop()?.toUpperCase()}</Label>
              <a href={ex.dataset.file} download className="btn btn-ghost !min-h-0 !px-3 !py-1.5 text-sm">
                Download CSV
              </a>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs [font-variant-ligatures:none]">
                <thead>
                  <tr>
                    {ex.dataset.columns.map((c) => (
                      <th key={c} scope="col" className="whitespace-nowrap border-b-2 border-[var(--w-rule)] px-2 py-1.5 text-left text-[var(--w-acc)]">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ex.dataset.rows.map((r) => (
                    <tr key={r[0]} className="odd:bg-black/20">
                      {r.map((v, i) => (
                        <td key={i} className={`whitespace-nowrap px-2 py-1 ${/^\d+$/.test(v) ? "text-right" : ""}`}>
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="panel p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Label>SOLUTION</Label>
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Solution language">
              {ex.solutions.map((s, i) => (
                <button
                  key={s.lang}
                  type="button"
                  role="tab"
                  aria-selected={i === lang}
                  onClick={() => setLang(i)}
                  className={`border-2 px-3 py-1 text-sm font-bold transition-colors ${
                    i === lang ? "border-[var(--w-acc)] bg-[var(--w-acc)] text-black" : "border-[var(--w-rule)] hover:border-[var(--w-acc)]"
                  }`}
                >
                  {s.lang}
                </button>
              ))}
              <button type="button" onClick={copy} className="border-2 border-[var(--w-rule)] px-3 py-1 text-sm hover:border-[var(--w-acc)]">
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
          <div className="mt-3" role="tabpanel" aria-label={`${sol.lang} solution`}>
            <Block>{sol.code}</Block>
          </div>
        </div>
      </div>
    </div>
  );
}
