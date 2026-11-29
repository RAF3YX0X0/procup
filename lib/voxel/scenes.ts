/**
 * Voxel layouts for each world, generated in code. All structures are original,
 * stylised block builds. The Finovate skyline is a silhouette-level homage to
 * I.I. Chundrigar Road landmarks, with no logos, signage or trademarks.
 */
import type { BlockKind } from "./textures";

export type Voxel = [x: number, y: number, z: number, kind: BlockKind];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

class VoxelSet {
  private map = new Map<string, Voxel>();
  set(x: number, y: number, z: number, k: BlockKind) {
    this.map.set(`${x},${y},${z}`, [x, y, z, k]);
  }
  has(x: number, y: number, z: number) {
    return this.map.has(`${x},${y},${z}`);
  }
  /** Hollow box: only boundary voxels are stored (keeps instance counts low). */
  box(x0: number, y0: number, z0: number, w: number, h: number, d: number, k: BlockKind | ((x: number, y: number, z: number) => BlockKind)) {
    for (let x = x0; x < x0 + w; x++)
      for (let y = y0; y < y0 + h; y++)
        for (let z = z0; z < z0 + d; z++) {
          const edge = x === x0 || x === x0 + w - 1 || y === y0 || y === y0 + h - 1 || z === z0 || z === z0 + d - 1;
          if (!edge) continue;
          this.set(x, y, z, typeof k === "function" ? k(x, y, z) : k);
        }
  }
  /** Hollow octagonal-ish cylinder around (cx, cz). */
  cylinder(cx: number, cz: number, y0: number, h: number, r: number, k: (x: number, y: number, z: number, a: number) => BlockKind) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r + 0.2) continue;
        const shell = d > r - 1.1;
        for (let y = y0; y < y0 + h; y++) {
          if (!shell && y !== y0 + h - 1) continue;
          this.set(x, y, z, k(x, y, z, Math.atan2(z - cz, x - cx)));
        }
      }
  }
  list(): Voxel[] {
    return [...this.map.values()];
  }
}

export interface SceneData {
  voxels: Voxel[];
  /** extra anchors used by the scene component */
  anchors: Record<string, [number, number, number]>;
}

/* ---------------- Obsidian world (home & site) ---------------- */
export function obsidianScene(): SceneData {
  const v = new VoxelSet();
  const r = rng(7);
  for (let x = -16; x <= 16; x++)
    for (let z = -18; z <= 4; z++) {
      const k: BlockKind = r() > 0.92 ? "crying" : "obsidian";
      v.set(x, 0, z, k);
      // broken rim / terrain bumps
      const dist = Math.hypot(x, z + 6);
      if (dist > 9 && r() > 0.82) v.set(x, 1, z, r() > 0.85 ? "crying" : "obsidian");
      if (dist > 12 && r() > 0.9) v.set(x, 2, z, "obsidian");
    }
  // portal frame (interior 8 × 10), centred on x = -0.5
  const px = -5, pz = -8, pw = 10, ph = 12;
  for (let x = px; x < px + pw; x++) {
    v.set(x, 1, pz, "obsidian");
    v.set(x, ph, pz, x % 3 === 0 ? "crying" : "obsidian");
  }
  for (let y = 1; y <= ph; y++) {
    v.set(px, y, pz, y % 3 === 0 ? "crying" : "obsidian");
    v.set(px + pw - 1, y, pz, y % 4 === 0 ? "crying" : "obsidian");
  }
  // steps up to the portal
  for (let x = px - 1; x < px + pw + 1; x++) v.set(x, 1, pz + 1, "obsidian");
  for (let x = px + 1; x < px + pw - 1; x++) v.set(x, 1, pz + 2, "obsidian");
  // floating shards
  const shards: [number, number, number][] = [[-11, 6, -10], [10, 8, -9], [-8, 11, -14], [11, 3, -4], [-12, 3, -3], [7, 13, -15]];
  shards.forEach(([x, y, z], i) => {
    v.set(x, y, z, i % 2 ? "crying" : "obsidian");
    v.set(x, y - 1, z, "obsidian");
  });
  return { voxels: v.list(), anchors: { portal: [px + pw / 2 - 0.5, ph / 2 + 0.5, pz], camera: [0, 6.5, 15] } };
}

/* ---------------- Builder zone (Build Karo) ---------------- */
/** Offset that places the construction site on the right half of the hero (text sits left). */
const BX = 9;
const BZ = -3;

export function builderScene(): SceneData {
  const v = new VoxelSet();
  const r = rng(11);
  for (let x = -22; x <= 24; x++)
    for (let z = -16; z <= 4; z++) v.set(x, 0, z, r() > 0.94 ? "crying" : "obsidian");
  // foundation + finished part of the build
  v.box(BX - 5, 1, BZ - 8, 10, 1, 6, "cream");
  v.box(BX - 5, 2, BZ - 8, 4, 3, 6, "cream");
  v.box(BX + 1, 2, BZ - 8, 4, 2, 6, "cream");
  // scaffolding towers
  for (const sx of [BX - 7, BX + 6]) for (let y = 1; y <= 9; y++) for (const sz of [BZ - 9, BZ - 2]) v.set(sx, y, sz, "scaffold");
  for (let x = BX - 7; x <= BX + 6; x++) {
    v.set(x, 9, BZ - 9, "scaffold");
    v.set(x, 9, BZ - 2, "scaffold");
  }
  // material piles
  [[BX + 13, -9], [BX + 10, -6], [BX - 13, -14], [-16, -13]].forEach(([x, z], i) => {
    v.set(x, 1, z, i === 1 ? "green" : "cream");
    v.set(x + 1, 1, z, "cream");
    v.set(x, 2, z, "cream");
  });
  return { voxels: v.list(), anchors: { site: [BX, 2, BZ - 5], camera: [0, 7, 16] } };
}

/** Blocks placed one by one in the Build Karo hero, in order. */
export function builderPlacements(): Voxel[] {
  const out: Voxel[] = [];
  for (let y = 5; y <= 7; y++)
    for (let x = -5; x <= -2; x++) out.push([BX + x, y, BZ - 6, y === 7 && x === -3 ? "green" : "cream"]);
  for (let y = 4; y <= 6; y++)
    for (let x = 1; x <= 4; x++) out.push([BX + x, y, BZ - 6, (x + y) % 5 === 0 ? "green" : "cream"]);
  out.push([BX, 8, BZ - 6, "green"], [BX - 1, 8, BZ - 6, "green"]);
  return out;
}

/* ---------------- Netherite world (Logic Lagao) ---------------- */
export function netheriteScene(): SceneData {
  const v = new VoxelSet();
  const r = rng(23);
  for (let x = -16; x <= 16; x++)
    for (let z = -18; z <= 4; z++) {
      const inLava = Math.hypot(x - 5, z + 7) < 3.4 || Math.hypot(x + 8, z + 12) < 2.2;
      if (inLava) {
        v.set(x, -0.3, z, "lava");
        continue;
      }
      v.set(x, 0, z, r() > 0.9 ? "debris" : "netherite");
    }
  // basalt pillars
  const pillars: [number, number, number][] = [[-10, -8, 9], [-6, -14, 12], [9, -13, 10], [12, -4, 6], [-13, -2, 5], [1, -16, 13], [-3, -10, 4]];
  pillars.forEach(([x, z, h]) => {
    for (let y = 1; y <= h; y++) {
      v.set(x, y, z, "basalt");
      if (y < h - 2 && (x + z) % 2 === 0) v.set(x + 1, y, z, "basalt");
    }
  });
  // ancient debris clusters
  [[-2, -4], [7, -2], [-9, -5], [3, -12]].forEach(([x, z]) => {
    v.set(x, 1, z, "debris");
    v.set(x + 1, 1, z, "debris");
    v.set(x, 2, z, "debris");
  });
  // netherite arena stairs
  v.box(-4, 1, -9, 8, 1, 4, "netherite");
  v.box(-3, 2, -9, 6, 1, 3, "netherite");
  return { voxels: v.list(), anchors: { lava: [5, 0, -7], camera: [0, 6, 14] } };
}

/* ---------------- Overworld (Finovate) — stylised I.I. Chundrigar Road skyline ---------------- */
export function overworldScene(): SceneData {
  const v = new VoxelSet();
  for (let x = -44; x <= 44; x++) for (let z = -30; z <= 8; z++) v.set(x, 0, z, "grass");
  // road
  for (let x = -44; x <= 44; x++) for (let z = -12; z <= -10; z++) v.set(x, 0, z, "stone");

  // 1) Pakistan Stock Exchange — modern block with stepped glass crown (stylised)
  const psx = { x: -36, z: -24 };
  v.box(psx.x, 1, psx.z, 11, 9, 7, (x, y) => (y % 3 === 0 ? "concrete" : "glass"));
  v.box(psx.x + 2, 10, psx.z + 1, 7, 4, 5, (x, y) => (y === 13 ? "concrete" : "glass"));
  v.box(psx.x + 4, 14, psx.z + 2, 3, 2, 3, "concrete");

  // 2) State Bank of Pakistan — classical colonnade base + central tower (stylised)
  const sbp = { x: -22, z: -24 };
  v.box(sbp.x, 1, sbp.z, 15, 6, 7, (x, y, z) => {
    if (z === sbp.z + 6 && y < 6 && (x - sbp.x) % 2 === 1) return "sandstone";
    return y === 6 ? "sandstone" : y === 1 ? "sandstone" : "concrete";
  });
  v.box(sbp.x + 4, 7, sbp.z + 1, 7, 13, 5, (x, y) => (y % 2 === 0 ? "concrete" : x % 2 ? "glass" : "concrete"));
  v.box(sbp.x + 5, 20, sbp.z + 2, 5, 1, 3, "sandstone");

  // 3) Habib Bank Plaza — slender round tower with vertical fins (stylised)
  v.cylinder(-3, -21, 1, 34, 3.6, (x, y, z, a) => {
    if (y >= 33) return "concrete";
    const fin = Math.round(((a + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0;
    return fin ? "concrete" : "glass";
  });
  v.cylinder(-3, -21, 35, 2, 2.2, () => "concrete");

  // 4) MCB Tower — tall slab with setbacks and a mast (stylised)
  const mcb = { x: 8, z: -25 };
  v.box(mcb.x, 1, mcb.z, 8, 30, 6, (x, y) => (x === mcb.x || x === mcb.x + 7 ? "concrete" : y % 4 === 0 ? "concrete" : "glass"));
  v.box(mcb.x + 1, 31, mcb.z + 1, 6, 4, 4, "glass");
  v.box(mcb.x + 2, 35, mcb.z + 2, 4, 2, 2, "concrete");
  for (let y = 37; y <= 42; y++) v.set(mcb.x + 3, y, mcb.z + 2, "concrete");

  // 5) National Bank of Pakistan HQ — tower crowned with arches (stylised)
  const nbp = { x: 23, z: -24 };
  v.box(nbp.x, 1, nbp.z, 10, 24, 7, (x, y) => (y % 3 === 0 ? "concrete" : x % 3 === 0 ? "concrete" : "glass"));
  for (let x = nbp.x; x < nbp.x + 10; x++) {
    const arch = (x - nbp.x) % 3 !== 0;
    v.set(x, 25, nbp.z + 6, arch ? "glass" : "concrete");
    v.set(x, 26, nbp.z + 6, "concrete");
    v.set(x, 26, nbp.z, "concrete");
    v.set(x, 25, nbp.z, arch ? "glass" : "concrete");
  }

  // trees along the road
  for (let x = -40; x <= 40; x += 8) {
    for (let y = 1; y <= 2; y++) v.set(x, y, -8, "dirt");
    v.box(x - 1, 3, -9, 3, 2, 3, "grassTop");
  }
  return {
    voxels: v.list(),
    anchors: { camera: [6, 14, 58], look: [2, 15, -20] },
  };
}

/* ---------------- GG Night ---------------- */
export function ggNightScene(): SceneData {
  const v = new VoxelSet();
  const r = rng(31);
  for (let x = -18; x <= 18; x++) for (let z = -16; z <= 6; z++) v.set(x, 0, z, r() > 0.9 ? "obsidian" : "night");
  // stage
  v.box(-9, 1, -12, 18, 2, 7, "stage");
  // trusses
  for (let y = 3; y <= 11; y++) {
    v.set(-9, y, -12, "scaffold");
    v.set(8, y, -12, "scaffold");
  }
  for (let x = -9; x <= 8; x++) v.set(x, 11, -12, "scaffold");
  // speaker stacks
  [-12, 11].forEach((x) => v.box(x, 1, -10, 2, 5, 2, "netherite"));
  return { voxels: v.list(), anchors: { stage: [0, 3, -9], camera: [0, 6, 16] } };
}
