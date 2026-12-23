import type { CompetitionId } from "@/content/site";

type Props = { className?: string; as?: "span" | "h1" | "h2" | "p" };

/** ProCUP wordmark: "Pro" Jersey 15 cream, "CUP" Jersey 15 orange, line-height 0.9. */
export function ProCupWordmark({ className = "", as: Tag = "span", year = false }: Props & { year?: boolean }) {
  return (
    <Tag className={`inline-block font-pixel leading-[0.9] ${className}`}>
      <span style={{ fontWeight: 500, color: "#F5EEE6" }}>Pro</span>
      <span style={{ fontWeight: 700, color: "#FF6B1A" }}>
        CUP
      </span>
      {year ? <span style={{ fontWeight: 700, color: "#FFC233" }}> 2027</span> : null}
    </Tag>
  );
}

/** "BUILD" Jersey 15 700 + Urdu "کرو" Gulzar green, same size, small gap. */
export function BuildKaroWordmark({ className = "", as: Tag = "span" }: Props) {
  return (
    <Tag className={`inline-flex items-baseline gap-[0.18em] leading-none ${className}`}>
      <span className="sr-only">Build Karo</span>
      <span aria-hidden className="font-pixel" style={{ fontWeight: 700, color: "#F2EDE4" }}>BUILD</span>
      <span aria-hidden lang="ur" dir="rtl" className="font-urdu" style={{ color: "#2ED47A", lineHeight: 1 }}>کرو</span>
    </Tag>
  );
}

/** "LOGIC" Jersey 15 700 + Urdu "لگاؤ" green. */
export function LogicLagaoWordmark({ className = "", as: Tag = "span" }: Props) {
  return (
    <Tag className={`inline-flex items-baseline gap-[0.18em] leading-none ${className}`}>
      <span className="sr-only">Logic Lagao</span>
      <span aria-hidden className="font-pixel" style={{ fontWeight: 700, color: "#E2E8F0" }}>LOGIC</span>
      <span aria-hidden lang="ur" dir="rtl" className="font-urdu" style={{ color: "#39FF9A", lineHeight: 1 }}>لگاؤ</span>
    </Tag>
  );
}

export function CompetitionWordmark({ id, className, as }: Props & { id: CompetitionId }) {
  switch (id) {
    case "build-karo":
      return <BuildKaroWordmark className={className} as={as} />;
    case "logic-lagao":
      return <LogicLagaoWordmark className={className} as={as} />;
  }
}
