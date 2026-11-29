"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { blockCanvas, emissive, type BlockKind } from "@/lib/voxel/textures";
import type { Voxel } from "@/lib/voxel/scenes";

const texCache = new Map<string, THREE.CanvasTexture>();

export function blockTexture(kind: BlockKind, seed = 1) {
  const key = `${kind}:${seed}`;
  let t = texCache.get(key);
  if (!t) {
    t = new THREE.CanvasTexture(blockCanvas(kind, seed));
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(key, t);
  }
  return t;
}

const transparentKinds: BlockKind[] = ["glass", "scaffold"];

export function blockMaterial(kind: BlockKind): THREE.Material | THREE.Material[] {
  const make = (k: BlockKind) => {
    const e = emissive[k];
    const m = new THREE.MeshStandardMaterial({
      map: blockTexture(k),
      roughness: k === "glass" ? 0.2 : 0.95,
      metalness: k === "gold" ? 0.4 : k === "netherite" ? 0.2 : 0,
      transparent: k === "glass",
      opacity: k === "glass" ? 0.85 : 1,
      alphaTest: k === "scaffold" ? 0.5 : 0,
      side: k === "scaffold" ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (e) {
      m.emissive = new THREE.Color(e.color);
      m.emissiveMap = blockTexture(k);
      m.emissiveIntensity = e.intensity;
    }
    return m;
  };
  if (kind === "grass") {
    const side = make("grass");
    return [side, side, make("grassTop"), make("dirt"), side, side];
  }
  return make(kind);
}

const box = new THREE.BoxGeometry(1, 1, 1);

/** Renders a voxel list as one InstancedMesh per block kind. */
export function VoxelMesh({ voxels, castShadow = false }: { voxels: Voxel[]; castShadow?: boolean }) {
  const groups = useMemo(() => {
    const g = new Map<BlockKind, Voxel[]>();
    for (const v of voxels) {
      const list = g.get(v[3]) ?? [];
      list.push(v);
      g.set(v[3], list);
    }
    return [...g.entries()];
  }, [voxels]);

  return (
    <group>
      {groups.map(([kind, list]) => (
        <KindMesh key={kind} kind={kind} list={list} castShadow={castShadow && !transparentKinds.includes(kind)} />
      ))}
    </group>
  );
}

function KindMesh({ kind, list, castShadow }: { kind: BlockKind; list: Voxel[]; castShadow: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(() => blockMaterial(kind), [kind]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    list.forEach(([x, y, z], i) => {
      o.position.set(x, y, z);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [list]);
  return <instancedMesh ref={ref} args={[box, material, list.length]} castShadow={castShadow} receiveShadow frustumCulled={false} />;
}
