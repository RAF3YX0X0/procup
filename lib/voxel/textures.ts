/**
 * Original 16×16 block textures, generated procedurally on a canvas.
 * Nothing here is copied from any game: every pixel comes from a seeded RNG + palette.
 */

export type BlockKind =
  | "obsidian"
  | "crying"
  | "netherite"
  | "debris"
  | "basalt"
  | "lava"
  | "grass"
  | "grassTop"
  | "dirt"
  | "stone"
  | "cream"
  | "green"
  | "scaffold"
  | "glass"
  | "gold"
  | "concrete"
  | "sandstone"
  | "cloud"
  | "stage"
  | "night";

export const TEX = 16;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Px = (x: number, y: number, r: () => number) => string;

const pick = (r: () => number, arr: string[]) => arr[Math.floor(r() * arr.length)];

const painters: Record<BlockKind, Px> = {
  obsidian: (x, y, r) => {
    const v = r();
    if (v > 0.93) return pick(r, ["#5B2A86", "#6E36A3", "#3E1D63"]); // purple flecks
    return pick(r, ["#1A1328", "#221935", "#2A1F40", "#1D1530", "#30244A"]);
  },
  crying: (x, y, r) => {
    const v = r();
    if (v > 0.8) return pick(r, ["#A35BFF", "#C084FF", "#8A3FFF"]);
    if (v > 0.7) return "#5B2A86";
    return pick(r, ["#1A1328", "#221935", "#2A1F40"]);
  },
  netherite: (x, y, r) => {
    // dark grey bricks with mortar lines
    const row = Math.floor(y / 4);
    const off = row % 2 ? 4 : 0;
    if (y % 4 === 3 || (x + off) % 8 === 7) return "#1A1719";
    return pick(r, ["#4A4248", "#544B52", "#5C5259", "#463F44", "#4F474D"]);
  },
  debris: (x, y, r) => {
    const ring = Math.abs(((x * 7 + y * 3) % 9) - 4) < 1;
    if (ring) return pick(r, ["#6B4A3A", "#5A3B2E"]);
    return pick(r, ["#5A3F35", "#6A4A3C", "#4B352D", "#75503F"]);
  },
  basalt: (x, y, r) => {
    if (x === 0 || x === 15) return "#1E1F22";
    const stripe = x % 4 === 0;
    return stripe ? pick(r, ["#2A2B2F", "#26272B"]) : pick(r, ["#3C3E44", "#45474E", "#35373C", "#4C4E55"]);
  },
  lava: (x, y, r) => {
    const v = Math.sin(x * 0.9 + r() * 0.8) + Math.cos(y * 0.7);
    if (v > 1.2) return pick(r, ["#FFE08A", "#FFD15C"]);
    if (v > 0.3) return pick(r, ["#FF9A26", "#FF8320"]);
    return pick(r, ["#E8382B", "#F45120", "#D9301F"]);
  },
  grassTop: (x, y, r) => pick(r, ["#4FA83A", "#5DB843", "#47992F", "#66C24B", "#3F8C2B"]),
  grass: (x, y, r) => {
    const depth = 3 + Math.floor(r() * 2.2);
    if (y < depth) return pick(r, ["#4FA83A", "#5DB843", "#47992F", "#66C24B"]);
    return pick(r, ["#7A5434", "#8A6040", "#6B4A2E", "#94693F", "#5E4027"]);
  },
  dirt: (x, y, r) => pick(r, ["#7A5434", "#8A6040", "#6B4A2E", "#94693F", "#5E4027"]),
  stone: (x, y, r) => pick(r, ["#7D7D80", "#8A8A8D", "#6F6F72", "#949497", "#686869"]),
  cream: (x, y, r) => {
    if (y === 0 || x === 0) return "#F2EDE4";
    if (y === 15 || x === 15) return "#A69A8B";
    return pick(r, ["#D9D0C3", "#DED6CA", "#D2C8BA", "#D9D0C3"]);
  },
  green: (x, y, r) => {
    if (y === 0 || x === 0) return "#8CF0B8";
    if (y === 15 || x === 15) return "#1A9A55";
    return pick(r, ["#2ED47A", "#34DA80", "#28C66F"]);
  },
  scaffold: (x, y, r) => {
    const edge = x < 2 || x > 13 || y < 2 || y > 13;
    const diag = Math.abs(x - y) < 2;
    if (edge || diag) return pick(r, ["#C9A15E", "#B88F4E", "#D6B06C"]);
    return "rgba(0,0,0,0)";
  },
  glass: (x, y, r) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) return "#9FC7D8";
    if (x === y + 3 || x === y + 4) return "rgba(255,255,255,0.55)";
    return pick(r, ["rgba(120,180,210,0.45)", "rgba(110,170,200,0.4)"]);
  },
  gold: (x, y, r) => {
    if (y === 0 || x === 0) return "#FFE9A3";
    if (y === 15 || x === 15) return "#C9961C";
    return pick(r, ["#F7C948", "#F2BF33", "#FAD266", "#EDB82C"]);
  },
  concrete: (x, y, r) => {
    if (y % 8 === 0) return "#9A958C";
    return pick(r, ["#C8C2B7", "#BFB9AE", "#D1CBC1", "#C4BEB3"]);
  },
  sandstone: (x, y, r) => {
    if (y % 5 === 0) return "#B89A6A";
    return pick(r, ["#D8BE8C", "#D2B683", "#DEC596", "#CCAF7C"]);
  },
  cloud: (x, y, r) => pick(r, ["#FFFFFF", "#F5F8FB", "#EEF3F8"]),
  stage: (x, y, r) => {
    if (y % 4 === 0) return "#1A1430";
    return pick(r, ["#2C2546", "#332A52", "#271F40"]);
  },
  night: (x, y, r) => pick(r, ["#120F1E", "#161227", "#0F0C1A"]),
};

const cache = new Map<string, HTMLCanvasElement>();

export function blockCanvas(kind: BlockKind, seed = 1): HTMLCanvasElement {
  const key = `${kind}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = TEX;
  c.height = TEX;
  const ctx = c.getContext("2d")!;
  const r = rng(seed * 9973 + kind.length * 131);
  const paint = painters[kind];
  for (let y = 0; y < TEX; y++) {
    for (let x = 0; x < TEX; x++) {
      ctx.fillStyle = paint(x, y, r);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  cache.set(key, c);
  return c;
}

/** Data URL for use as a tiled CSS background (scaled with image-rendering: pixelated). */
export function blockDataUrl(kind: BlockKind, seed = 1): string {
  return blockCanvas(kind, seed).toDataURL("image/png");
}

/** Emissive kinds glow in 3D scenes. */
export const emissive: Partial<Record<BlockKind, { color: string; intensity: number }>> = {
  crying: { color: "#A35BFF", intensity: 1.6 },
  lava: { color: "#FF7A1A", intensity: 2.2 },
  gold: { color: "#7A5A00", intensity: 0.25 },
  green: { color: "#0E6B37", intensity: 0.35 },
};
