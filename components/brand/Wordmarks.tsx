import type { CompetitionId } from "@/content/site";

type Props = { className?: string; as?: "span" | "h1" | "h2" | "p" };

/** ProCUP wordmark: "Pro" Pixelify 500 cream, "CUP" Pixelify 700 orange, line-height 0.9. */
export function ProCupWordmark({ className = "", as: Tag = "span", year = false }: Props & { year?: boolean }) {
  return (
    <Tag className={`inline-block font-pixel leading-[0.9] ${className}`}>
      <span style={{ fontWeight: 500, color: "#F5EEE6" }}>Pro</span>
      <span style={{ fontWeight: 700, color: "#FF6B1A" }}>
        {/* Pixelify's "C" reads as an "O" at small sizes, so cut a clear opening on its right side. */}
        <span className="inline-block" style={{ clipPath: "polygon(0 0,100% 0,100% 30%,58% 30%,58% 70%,100% 70%,100% 100%,0 100%)" }}>C</span>UP
      </span>
      {year ? <span style={{ fontWeight: 700, color: "#FFC233" }}> 2027</span> : null}
    </Tag>
  );
}

/** "BUILD" Pixelify 700 + Urdu "کرو" Gulzar green, same size, small gap. */
export function BuildKaroWordmark({ className = "", as: Tag = "span" }: Props) {
  return (
    <Tag className={`inline-flex items-baseline gap-[0.18em] leading-none ${className}`}>
      <span className="sr-only">Build Karo</span>
      <span aria-hidden className="font-pixel" style={{ fontWeight: 700, color: "#F2EDE4" }}>BUILD</span>
      <span aria-hidden lang="ur" dir="rtl" className="font-urdu" style={{ color: "#2ED47A", lineHeight: 1 }}>کرو</span>
    </Tag>
  );
}

/** "LOGIC" Pixelify 700 + Urdu "لگاؤ" green. */
export function LogicLagaoWordmark({ className = "", as: Tag = "span" }: Props) {
  return (
    <Tag className={`inline-flex items-baseline gap-[0.18em] leading-none ${className}`}>
      <span className="sr-only">Logic Lagao</span>
      <span aria-hidden className="font-pixel" style={{ fontWeight: 700, color: "#E2E8F0" }}>LOGIC</span>
      <span aria-hidden lang="ur" dir="rtl" className="font-urdu" style={{ color: "#39FF9A", lineHeight: 1 }}>لگاؤ</span>
    </Tag>
  );
}

/** "FINOVATE" Pixelify 700, "FIN" in gold. */
export function FinovateWordmark({ className = "", as: Tag = "span" }: Props) {
  return (
    <Tag className={`inline-block font-pixel leading-none ${className}`} style={{ fontWeight: 700 }}>
      <span style={{ color: "#F7C948" }}>FIN</span>
      <span style={{ color: "#EAF4EF" }}>OVATE</span>
    </Tag>
  );
}

/** "GG" Pixelify 700 + "NIGHT" Press Start 2P purple at ~20% of the GG size. */
export function GGNightWordmark({ className = "", as: Tag = "span" }: Props) {
  return (
    <Tag className={`inline-flex items-end gap-[0.08em] leading-none ${className}`}>
      <span className="sr-only">GG Night</span>
      <span aria-hidden className="font-pixel" style={{ fontWeight: 700, color: "#EDEBA8", lineHeight: 0.85 }}>GG</span>
      <span aria-hidden className="font-press" style={{ fontSize: "0.2em", color: "#B983FF", paddingBottom: "0.12em" }}>NIGHT</span>
    </Tag>
  );
}

export function CompetitionWordmark({ id, className, as }: Props & { id: CompetitionId | "gg-night" }) {
  switch (id) {
    case "build-karo":
      return <BuildKaroWordmark className={className} as={as} />;
    case "logic-lagao":
      return <LogicLagaoWordmark className={className} as={as} />;
    case "finovate":
      return <FinovateWordmark className={className} as={as} />;
    case "gg-night":
      return <GGNightWordmark className={className} as={as} />;
  }
}
