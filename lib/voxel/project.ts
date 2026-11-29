/**
 * Front-projects a voxel scene into pixel "runs" for a static SVG backdrop.
 * Used as the no-WebGL / low-end / reduced-motion version of every world,
 * and rendered on the server so it costs zero client JS.
 */
import type { BlockKind } from "./textures";
import type { Voxel } from "./scenes";
import type { WorldId } from "@/content/site";

const base: Record<BlockKind, string> = {
  obsidian: "#161022",
  crying: "#7B3FD0",
  netherite: "#3E373B",
  debris: "#4A342C",
  basalt: "#3C3E44",
  lava: "#FF7A1A",
  grass: "#55AE3E",
  grassTop: "#55AE3E",
  dirt: "#7A5434",
  stone: "#7D7D80",
  cream: "#D9D0C3",
  green: "#2ED47A",
  scaffold: "#C9A15E",
  glass: "#8CC3DC",
  gold: "#F7C948",
  concrete: "#C8C2B7",
  sandstone: "#D8BE8C",
  cloud: "#FFFFFF",
  stage: "#2C2546",
  night: "#14102A",
};

function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `#${((1 << 24) | (Math.min(255, r) << 16) | (Math.min(255, g) << 8) | Math.min(255, b)).toString(16).slice(1)}`;
}

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const underground: Record<WorldId, { rows: number; pick: (x: number, y: number) => string }> = {
  obsidian: {
    rows: 5,
    pick: (x, y) => {
      const h = hash(x, y);
      return h > 0.93 ? "#7B3FD0" : h > 0.6 ? "#1E1530" : h > 0.3 ? "#140E20" : "#100B19";
    },
  },
  builder: {
    rows: 5,
    pick: (x, y) => {
      const h = hash(x, y);
      return h > 0.95 ? "#2ED47A" : h > 0.6 ? "#1E1530" : "#120E1A";
    },
  },
  netherite: {
    rows: 5,
    pick: (x, y) => {
      const h = hash(x, y);
      return h > 0.94 ? "#FF7A1A" : h > 0.86 ? "#4A342C" : h > 0.4 ? "#3A3438" : "#2A2528";
    },
  },
  overworld: {
    rows: 6,
    pick: (x, y) => {
      const h = hash(x, y);
      if (y >= -2) return h > 0.5 ? "#7A5434" : "#6B4A2E";
      if (h > 0.96) return "#2BD4B4";
      if (h > 0.93) return "#F7C948";
      return h > 0.5 ? "#7D7D80" : "#6F6F72";
    },
  },
  ggnight: {
    rows: 4,
    pick: (x, y) => {
      const h = hash(x, y);
      return h > 0.95 ? "#B983FF" : h > 0.5 ? "#161227" : "#100C1E";
    },
  },
};

export interface Run {
  x: number;
  y: number;
  w: number;
  c: string;
}

export interface Projection {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  runs: Run[];
}

export interface Cells {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  cells: Map<string, string>;
}

/** Orthographic front view (camera looking down -z). Nearer voxels are brighter. */
export function projectCells(voxels: Voxel[], world: WorldId, xRange?: [number, number]): Cells {
  const front = new Map<string, Voxel>();
  let minZ = Infinity,
    maxZ = -Infinity;
  for (const v of voxels) {
    const y = Math.round(v[1]);
    if (xRange && (v[0] < xRange[0] || v[0] > xRange[1])) continue;
    const key = `${v[0]},${y}`;
    const cur = front.get(key);
    if (!cur || v[2] > cur[2]) front.set(key, v);
    minZ = Math.min(minZ, v[2]);
    maxZ = Math.max(maxZ, v[2]);
  }
  const cells = new Map<string, string>();
  let minX = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const [key, v] of front) {
    const [x, y] = key.split(",").map(Number);
    const depth = (v[2] - minZ) / Math.max(1, maxZ - minZ);
    const n = hash(x, y) * 0.12 - 0.06;
    const k = v[3] === "grass" && y === 0 ? "grassTop" : v[3];
    cells.set(key, shade(base[k], 0.55 + depth * 0.45 + n));
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const ug = underground[world];
  for (let x = minX; x <= maxX; x++) for (let y = -1; y >= -ug.rows; y--) cells.set(`${x},${y}`, ug.pick(x, y));
  const minY = -ug.rows;
  return { minX, maxX, minY, maxY, cells };
}

export function projectFront(voxels: Voxel[], world: WorldId, xRange?: [number, number]): Projection {
  const { minX, maxX, minY, maxY, cells } = projectCells(voxels, world, xRange);
  // merge horizontal runs
  const runs: Run[] = [];
  for (let y = maxY; y >= minY; y--) {
    let run: Run | null = null;
    for (let x = minX; x <= maxX + 1; x++) {
      const c = cells.get(`${x},${y}`);
      if (run && c === run.c) {
        run.w++;
        continue;
      }
      if (run) runs.push(run);
      run = c ? { x, y, w: 1, c } : null;
    }
  }
  return { minX, maxX, minY, maxY, runs };
}
