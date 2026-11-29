/** Deterministic, original 10×10 pixel avatar generated from a name (placeholder until photos arrive). */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const skins = ["#F1C9A5", "#D9A27A", "#B77B57", "#8D5A3B", "#E8B990"];
const hairs = ["#1B1412", "#3A2418", "#5A3A22", "#20160F", "#0F0B0A"];
const shirts = ["#FF6B1A", "#2ED47A", "#39FF9A", "#F7C948", "#B983FF", "#21D4E0", "#E8382B"];
const bgs = ["#1E1713", "#1A1C16", "#12171A", "#0C1E1B", "#120F1E"];

export function PixelAvatar({ seed, className = "" }: { seed: string; className?: string }) {
  const h = hash(seed);
  const r = (n: number) => (h >>> n) & 0xff;
  const skin = skins[r(0) % skins.length];
  const hair = hairs[r(4) % hairs.length];
  const shirt = shirts[r(8) % shirts.length];
  const bg = bgs[r(12) % bgs.length];
  const hairStyle = r(16) % 2; // 0 short, 1 long

  const px: [number, number, number, number, string][] = [];
  const add = (x: number, y: number, w: number, hh: number, c: string) => px.push([x, y, w, hh, c]);

  add(0, 0, 10, 10, bg);
  // shoulders / shirt
  add(1, 8, 8, 2, shirt);
  add(4, 8, 2, 1, skin);
  // neck + face
  add(4, 7, 2, 1, skin);
  add(3, 2, 4, 5, skin);
  // hair
  add(3, 1, 4, 1, hair);
  add(2, 2, 1, hairStyle === 1 ? 5 : 2, hair);
  add(7, 2, 1, hairStyle === 1 ? 5 : 2, hair);
  add(3, 2, 4, 1, hair);
  // eyes
  add(4, 4, 1, 1, "#15110E");
  add(6, 4, 1, 1, "#15110E");
  // mouth
  add(4, 6, 2, 1, "#6B3226");

  return (
    <svg viewBox="0 0 10 10" className={`pixelated ${className}`} shapeRendering="crispEdges" aria-hidden preserveAspectRatio="xMidYMid slice">
      {px.map(([x, y, w, hh, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={hh} fill={c} />
      ))}
    </svg>
  );
}
