import { projectCells } from "@/lib/voxel/project";
import { encodePng } from "@/lib/voxel/png";
import { builderScene, ggNightScene, netheriteScene, obsidianScene, overworldScene } from "@/lib/voxel/scenes";
import type { WorldId } from "@/content/site";

const skies: Record<WorldId, string> = {
  obsidian:
    "radial-gradient(ellipse 60% 45% at 50% 62%, rgb(255 107 26 / .28), transparent 70%), radial-gradient(ellipse 50% 40% at 50% 55%, rgb(155 92 255 / .25), transparent 70%), linear-gradient(#06040B, #110A1D 55%, #15110E)",
  builder:
    "radial-gradient(ellipse 55% 40% at 50% 60%, rgb(46 212 122 / .18), transparent 70%), linear-gradient(#07080A, #11140F 60%, #12130F)",
  netherite:
    "radial-gradient(ellipse 70% 35% at 60% 85%, rgb(255 106 26 / .45), transparent 70%), linear-gradient(#120504, #2A0C05 55%, #1A0905)",
  overworld: "linear-gradient(#3E9FE0, #84C9F0 55%, #CDEFFF)",
  ggnight:
    "radial-gradient(ellipse 60% 45% at 50% 30%, rgb(185 131 255 / .32), transparent 70%), linear-gradient(#05040B, #150E31 65%, #07060C)",
};

const scenes: Record<WorldId, () => ReturnType<typeof obsidianScene>> = {
  obsidian: obsidianScene,
  builder: builderScene,
  netherite: netheriteScene,
  overworld: overworldScene,
  ggnight: ggNightScene,
};

function seeded(n: number) {
  const s = Math.sin(n * 91.345) * 47453.5453;
  return s - Math.floor(s);
}

const particleColors: Record<WorldId, string> = {
  obsidian: "#B983FF",
  builder: "#2ED47A",
  netherite: "#FF9A26",
  overworld: "#F7C948",
  ggnight: "#EDEBA8",
};

const imageCache = new Map<WorldId, { uri: string; minX: number; maxY: number; w: number; h: number }>();

/** Rasterises the front projection into a tiny PNG data URI (1 px per block). Cached per world. */
function terrainImage(world: WorldId) {
  const hit = imageCache.get(world);
  if (hit) return hit;
  const p = projectCells(scenes[world]().voxels, world);
  const w = p.maxX - p.minX + 1;
  const h = p.maxY - p.minY + 1;
  const rgba = new Uint8Array(w * h * 4);
  for (const [key, hex] of p.cells) {
    const [x, y] = key.split(",").map(Number);
    const px = x - p.minX;
    const py = p.maxY - y;
    const i = (py * w + px) * 4;
    const n = parseInt(hex.slice(1), 16);
    rgba[i] = (n >> 16) & 255;
    rgba[i + 1] = (n >> 8) & 255;
    rgba[i + 2] = n & 255;
    rgba[i + 3] = 255;
  }
  const out = { uri: `data:image/png;base64,${encodePng(w, h, rgba).toString("base64")}`, minX: p.minX, maxY: p.maxY, w, h };
  imageCache.set(world, out);
  return out;
}

/** Static, server-rendered pixel diorama of a world (front projection of its voxel scene) + CSS life. */
export function Backdrop({ world, height = "62%" }: { world: WorldId; height?: string }) {
  const p = terrainImage(world);
  const { w, h } = p;
  const night = world !== "overworld";
  const particleColor = particleColors[world];

  return (
    <div className="backdrop-fallback absolute inset-0 transition-opacity duration-1000" aria-hidden>
      <div className="absolute inset-0" style={{ background: skies[world] }} />

      {night &&
        Array.from({ length: 28 }, (_, i) => (
          <span
            key={`s${i}`}
            className="absolute block"
            style={{
              left: `${seeded(i) * 100}%`,
              top: `${seeded(i + 99) * 55}%`,
              width: seeded(i + 7) > 0.8 ? 4 : 2,
              height: seeded(i + 7) > 0.8 ? 4 : 2,
              background: world === "ggnight" && i % 5 === 0 ? "#B983FF" : "#F5EEE6",
              animation: `twinkle ${2 + seeded(i + 3) * 4}s ${seeded(i + 5) * 4}s steps(3) infinite`,
            }}
          />
        ))}

      {world === "overworld" &&
        [
          [8, 14, 18],
          [38, 8, 24],
          [70, 18, 16],
          [88, 6, 12],
        ].map(([l, t, wv], i) => (
          <span
            key={`c${i}`}
            className="absolute block"
            style={{
              left: `${l}%`,
              top: `${t}%`,
              width: `${wv}vw`,
              height: "3.2vw",
              minHeight: 14,
              background: "#fff",
              boxShadow: "inset 0 -6px 0 #E3EEF6",
              opacity: 0.95,
              animation: `cloud-drift ${70 + i * 25}s linear infinite`,
            }}
          />
        ))}

      {world === "ggnight" &&
        [0, 1, 2, 3, 4].map((i) => (
          <span
            key={`b${i}`}
            className="absolute bottom-[30%] block origin-bottom"
            style={{
              left: `${10 + i * 16}%`,
              width: "16vw",
              height: "70%",
              background: `linear-gradient(to top, ${i % 2 ? "rgb(237 235 168 / .2)" : "rgb(185 131 255 / .22)"}, transparent)`,
              clipPath: "polygon(45% 100%, 55% 100%, 100% 0, 0 0)",
              transform: `rotate(${(i - 2) * 9}deg)`,
              animation: `flicker ${3 + i}s ease-in-out infinite`,
            }}
          />
        ))}

      {/* pixel terrain */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full"
        style={{ height }}
        viewBox={`${p.minX} ${-p.maxY - 1} ${w} ${h}`}
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
      >
        <defs>
          <linearGradient id={`portal-${world}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9B5CFF" />
            <stop offset=".55" stopColor="#FF6B1A" />
            <stop offset="1" stopColor="#FFC233" />
          </linearGradient>
        </defs>
        <image href={p.uri} x={p.minX} y={-p.maxY - 1} width={w} height={h} preserveAspectRatio="none" style={{ imageRendering: "pixelated" }} />
        {world === "obsidian" && (
          <rect x={-4} y={-12} width={8} height={10} fill={`url(#portal-${world})`} style={{ animation: "flicker 2.4s ease-in-out infinite" }} />
        )}
      </svg>

      {/* floating particles */}
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={`p${i}`}
          className="absolute bottom-0 block"
          style={
            {
              left: `${seeded(i + 40) * 100}%`,
              width: seeded(i) > 0.6 ? 6 : 4,
              height: seeded(i) > 0.6 ? 6 : 4,
              background: particleColor,
              boxShadow: `0 0 8px ${particleColor}`,
              "--dx": `${(seeded(i + 2) - 0.5) * 120}px`,
              animation: `float-up ${9 + seeded(i + 11) * 10}s ${seeded(i + 21) * -18}s linear infinite`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
