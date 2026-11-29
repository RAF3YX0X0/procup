import type { Faq as FaqT } from "@/content/site";

/** Accessible, zero-JS accordion built on <details>. */
export function Faq({ items }: { items: readonly FaqT[] }) {
  return (
    <div className="grid gap-3">
      {items.map((f) => (
        <details key={f.q} className="panel group">
          <summary className="flex min-h-[56px] items-center justify-between gap-4 px-4 py-3 font-pixel text-lg font-bold sm:px-5 sm:text-xl">
            <span>{f.q}</span>
            <span aria-hidden className="faq-icon grid h-8 w-8 shrink-0 place-items-center bg-[var(--w-acc)] text-2xl leading-none text-black transition-transform">
              +
            </span>
          </summary>
          <p className="px-4 pb-5 text-[var(--w-muted)] sm:px-5">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
