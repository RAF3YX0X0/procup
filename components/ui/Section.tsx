import type { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
  className = "",
  headClass = "",
  titleClass = "",
}: {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  className?: string;
  headClass?: string;
  titleClass?: string;
}) {
  const hid = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={title ? hid : undefined} className={`relative py-16 sm:py-24 ${className}`}>
      <div className="container-x">
        {(eyebrow || title || lead) && (
          <header className={`mb-10 max-w-3xl ${headClass}`}>
            {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
            {title && (
              <h2 id={hid} className={`h-display text-4xl sm:text-5xl md:text-6xl ${titleClass}`}>
                {title}
              </h2>
            )}
            {lead && <p className="mt-4 text-lg text-[var(--w-muted)]">{lead}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <div className={`ground-strip ${className}`} aria-hidden />;
}
