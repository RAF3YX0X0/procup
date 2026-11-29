import { pressureBar } from "@/lib/worlds";

/** ProCUP signature: gold → red block bar. Used as a divider and loader. */
export function PressureBar({ className = "", blocks = 7, animate = false }: { className?: string; blocks?: number; animate?: boolean }) {
  const colors = Array.from({ length: blocks }, (_, i) => pressureBar[Math.min(pressureBar.length - 1, Math.floor((i / blocks) * pressureBar.length))]);
  return (
    <div className={`flex gap-[3px] ${className}`} aria-hidden>
      {colors.map((c, i) => (
        <span
          key={i}
          className="block h-full flex-1"
          style={{
            background: c,
            boxShadow: "inset -2px -2px 0 rgb(0 0 0 / .25), inset 2px 2px 0 rgb(255 255 255 / .25)",
            animation: animate ? `block-drop .5s ${i * 0.07}s both` : undefined,
          }}
        />
      ))}
    </div>
  );
}

export function GroundStrip({ className = "" }: { className?: string }) {
  return <div className={`ground-strip ${className}`} aria-hidden />;
}
