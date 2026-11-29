/**
 * Prize pool, always "UP TO PKR <amount>" with "UP TO" set noticeably smaller (CLAUDE.md §1.4).
 */
export function Prize({ amount, className = "", upToClass = "" }: { amount: string; className?: string; upToClass?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-[0.3em] ${className}`}>
      <span className={`text-[0.38em] font-press tracking-wider opacity-90 ${upToClass}`}>UP TO</span>
      <span>
        PKR&nbsp;{amount}
      </span>
    </span>
  );
}
