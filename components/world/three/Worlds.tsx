"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";
import { VoxelMesh, blockMaterial, blockTexture } from "./VoxelMesh";
import {
  builderPlacements,
  builderScene,
  ggNightScene,
  netheriteScene,
  obsidianScene,
  overworldScene,
} from "@/lib/voxel/scenes";
import type { WorldId } from "@/content/site";

/** Seconds since this module loaded (independent of THREE.Clock, deprecated in r18x). */
const T0 = typeof performance !== "undefined" ? performance.now() : 0;
const now = () => (performance.now() - T0) / 1000;

/* ---------- shared camera rig: pointer parallax + scroll dolly ---------- */
function CameraRig({
  base,
  look,
  dolly = 4,
  sway = 1.2,
}: {
  base: [number, number, number];
  look: [number, number, number];
  dolly?: number;
  sway?: number;
}) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(...look), [look]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const scroll = typeof window === "undefined" ? 0 : Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const t = now();
    tmp.set(
      base[0] + state.pointer.x * sway + Math.sin(t * 0.25) * 0.3,
      base[1] + state.pointer.y * sway * 0.5 + Math.sin(t * 0.4) * 0.15 - scroll * 1.2,
      base[2] - scroll * dolly,
    );
    camera.position.lerp(tmp, 1 - Math.exp(-dt * 3));
    camera.lookAt(target);
  });
  return null;
}

/* ---------- Obsidian portal ---------- */
const portalVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const portalFrag = /* glsl */ `
uniform float uTime; uniform float uIgnite; varying vec2 vUv;
void main(){
  vec2 p = floor(vUv * vec2(32.0, 40.0)) / vec2(32.0, 40.0) - 0.5; p.y *= 1.25;
  float r = length(p);
  float a = atan(p.y, p.x);
  float swirl = sin(a * 3.0 + r * 18.0 - uTime * 2.2) * 0.5 + 0.5;
  float n = fract(sin(dot(floor(vUv*vec2(32.0,40.0)) + floor(uTime*6.0), vec2(12.9898,78.233))) * 43758.5453);
  vec3 purple = vec3(0.45, 0.15, 0.85);
  vec3 orange = vec3(1.0, 0.42, 0.10);
  vec3 gold = vec3(1.0, 0.76, 0.2);
  vec3 col = mix(purple, orange, pow(swirl, 2.2));
  col = mix(col, gold, smoothstep(0.18, 0.0, r) * 0.6);
  col += n * 0.08;
  float alpha = uIgnite * (0.7 + 0.2 * swirl);
  gl_FragColor = vec4(col * (0.35 + uIgnite * 0.4), alpha);
}`;

function Portal({ position }: { position: [number, number, number] }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uIgnite: { value: 0 } }), []);
  const born = useMemo(() => now(), []);
  useFrame(() => {
    const t = now() - born;
    const ignite = THREE.MathUtils.smoothstep(t, 0.4, 1.6);
    const u = mat.current?.uniforms ?? uniforms;
    u.uTime.value = t;
    u.uIgnite.value = ignite;
    if (light.current) light.current.intensity = ignite * (18 + Math.sin(t * 3) * 3);
  });
  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[8, 10]} />
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={portalVert} fragmentShader={portalFrag} transparent depthWrite={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0, 2]} color="#B06CFF" distance={24} decay={1.4} />
    </group>
  );
}

function ObsidianWorld() {
  const data = useMemo(obsidianScene, []);
  return (
    <>
      <color attach="background" args={["#0C0816"]} />
      <fog attach="fog" args={["#140B24", 22, 56]} />
      <ambientLight intensity={0.9} color="#B9A2E0" />
      <hemisphereLight args={["#8C6BD0", "#2A1408", 1.4]} />
      <directionalLight position={[6, 14, 10]} intensity={1.6} color="#FFD2B0" />
      <pointLight position={[0, 3, 6]} intensity={30} color="#FF6B1A" distance={18} decay={1.5} />
      <Stars radius={60} depth={20} count={1200} factor={3} fade speed={0.4} />
      <VoxelMesh voxels={data.voxels} />
      <Portal position={data.anchors.portal} />
      <Sparkles count={70} scale={[22, 10, 16]} position={[0, 5, -6]} size={3} speed={0.35} color="#B983FF" />
      <Sparkles count={30} scale={[10, 8, 8]} position={[0, 4, -4]} size={4} speed={0.5} color="#FF8A3D" />
      <CameraRig base={data.anchors.camera} look={[-0.5, 6, -8]} />
    </>
  );
}

/* ---------- Builder zone: blocks being placed ---------- */
function PlacedBlocks() {
  const list = useMemo(builderPlacements, []);
  const cream = useRef<THREE.InstancedMesh>(null);
  const green = useRef<THREE.InstancedMesh>(null);
  const creamList = useMemo(() => list.filter((v) => v[3] === "cream"), [list]);
  const greenList = useMemo(() => list.filter((v) => v[3] === "green"), [list]);
  const order = useMemo(() => new Map(list.map((v, i) => [v, i])), [list]);
  const mats = useMemo(() => ({ cream: blockMaterial("cream"), green: blockMaterial("green") }), []);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    const cycle = list.length * 0.28 + 3;
    const t = now() % cycle;
    const apply = (mesh: THREE.InstancedMesh | null, arr: typeof list) => {
      if (!mesh) return;
      arr.forEach((v, i) => {
        const start = order.get(v)! * 0.28;
        const p = THREE.MathUtils.clamp((t - start) / 0.45, 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        o.position.set(v[0], v[1] + (1 - ease) * 6, v[2]);
        const s = p <= 0 ? 0.0001 : 1;
        o.scale.setScalar(s);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    apply(cream.current, creamList);
    apply(green.current, greenList);
  });
  return (
    <>
      <instancedMesh ref={cream} args={[geo, mats.cream as THREE.Material, creamList.length]} frustumCulled={false} />
      <instancedMesh ref={green} args={[geo, mats.green as THREE.Material, greenList.length]} frustumCulled={false} />
    </>
  );
}

function BuilderWorld() {
  const data = useMemo(builderScene, []);
  return (
    <>
      <color attach="background" args={["#0D0E0B"]} />
      <fog attach="fog" args={["#10130E", 22, 55]} />
      <ambientLight intensity={0.55} color="#CFE8DA" />
      <hemisphereLight args={["#E7F5EC", "#14110C", 0.9]} />
      <directionalLight position={[14, 14, 10]} intensity={1.3} color="#FFF4E0" />
      <pointLight position={[9, 9, -5]} intensity={14} color="#2ED47A" distance={16} />
      <Stars radius={60} depth={20} count={700} factor={3} fade speed={0.3} />
      <VoxelMesh voxels={data.voxels} />
      <PlacedBlocks />
      <Sparkles count={40} scale={[20, 8, 14]} position={[8, 5, -8]} size={3} speed={0.3} color="#2ED47A" />
      <CameraRig base={data.anchors.camera} look={[2, 4, -8]} />
    </>
  );
}

/* ---------- Netherite: lava light & embers ---------- */
function LavaGlow({ position }: { position: [number, number, number] }) {
  const l = useRef<THREE.PointLight>(null);
  useFrame((s) => {
    if (l.current) l.current.intensity = 22 + Math.sin(now() * 7) * 4 + Math.sin(now() * 2.3) * 3;
  });
  return <pointLight ref={l} position={[position[0], 2, position[2]]} color="#FF6A1A" distance={22} decay={1.5} />;
}

function NetheriteWorld() {
  const data = useMemo(netheriteScene, []);
  const lavaTex = useMemo(() => blockTexture("lava"), []);
  useFrame((s) => {
    lavaTex.offset.y = (now() * 0.05) % 1;
  });
  return (
    <>
      <color attach="background" args={["#2A0C06"]} />
      <fog attach="fog" args={["#3A1208", 20, 60]} />
      <ambientLight intensity={1.4} color="#FFB08A" />
      <hemisphereLight args={["#FF8A4A", "#1A1A20", 1.6]} />
      <directionalLight position={[4, 12, 10]} intensity={1.6} color="#9FEFF5" />
      <pointLight position={[-6, 3, -2]} color="#FF6A1A" intensity={18} distance={16} decay={1.4} />
      <VoxelMesh voxels={data.voxels} />
      <LavaGlow position={data.anchors.lava} />
      <pointLight position={[-8, 3, -12]} color="#FF4A1A" intensity={10} distance={14} />
      <Sparkles count={110} scale={[26, 14, 18]} position={[0, 6, -6]} size={3.5} speed={0.8} color="#FF9A26" />
      <Sparkles count={25} scale={[20, 10, 14]} position={[0, 5, -6]} size={2} speed={0.4} color="#39FF9A" />
      <CameraRig base={data.anchors.camera} look={[0, 4, -8]} />
    </>
  );
}

/* ---------- Overworld: skyline, clouds, coins ---------- */
function Clouds() {
  const g = useRef<THREE.Group>(null);
  const mat = useMemo(() => blockMaterial("cloud") as THREE.Material, []);
  const clouds = useMemo(
    () =>
      [
        [-30, 30, -40, 10, 4],
        [5, 34, -46, 14, 5],
        [30, 28, -38, 9, 4],
        [-55, 33, -44, 12, 5],
        [55, 31, -42, 11, 4],
      ] as const,
    [],
  );
  useFrame((_, dt) => {
    if (!g.current) return;
    g.current.children.forEach((c) => {
      c.position.x += dt * 0.8;
      if (c.position.x > 75) c.position.x = -75;
    });
  });
  return (
    <group ref={g}>
      {clouds.map(([x, y, z, w, d], i) => (
        <mesh key={i} position={[x, y, z]} material={mat}>
          <boxGeometry args={[w, 1.4, d]} />
        </mesh>
      ))}
    </group>
  );
}

function Coins() {
  const g = useRef<THREE.Group>(null);
  const mat = useMemo(() => blockMaterial("gold") as THREE.Material, []);
  const coins = useMemo(() => [[-14, 22, -6], [18, 28, -4], [-4, 40, -10], [30, 34, -8], [-28, 26, -8], [6, 20, 4]] as const, []);
  useFrame((s) => {
    g.current?.children.forEach((c, i) => {
      c.rotation.y = now() * 1.2 + i;
      c.position.y = coins[i][1] + Math.sin(now() + i) * 0.6;
    });
  });
  return (
    <group ref={g}>
      {coins.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
          <cylinderGeometry args={[1.3, 1.3, 0.35, 10]} />
        </mesh>
      ))}
    </group>
  );
}

function OverWorld() {
  const data = useMemo(overworldScene, []);
  return (
    <>
      <color attach="background" args={["#7EC8F0"]} />
      <fog attach="fog" args={["#A9DBF5", 60, 140]} />
      <hemisphereLight args={["#DFF3FF", "#4FA83A", 1.0]} />
      <directionalLight position={[20, 40, 25]} intensity={1.6} color="#FFF6DC" />
      <VoxelMesh voxels={data.voxels} />
      <Clouds />
      <Coins />
      <CameraRig base={data.anchors.camera} look={data.anchors.look} dolly={6} sway={2} />
    </>
  );
}

/* ---------- GG Night: stage lights & fireflies ---------- */
function Beams() {
  const g = useRef<THREE.Group>(null);
  const colors = ["#B983FF", "#EDEBA8", "#8F5BFF", "#EDEBA8", "#B983FF"];
  useFrame((s) => {
    g.current?.children.forEach((c, i) => {
      c.rotation.z = Math.sin(now() * 0.6 + i * 1.3) * 0.5;
    });
  });
  return (
    <group ref={g} position={[0, 11, -12]}>
      {colors.map((c, i) => (
        <group key={i} position={[-8 + i * 4, 0, 0]}>
          <mesh position={[0, 9, 0]} rotation={[0, 0, 0]}>
            <coneGeometry args={[3, 18, 16, 1, true]} />
            <meshBasicMaterial color={c} transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GGNightWorld() {
  const data = useMemo(ggNightScene, []);
  return (
    <>
      <color attach="background" args={["#090619"]} />
      <fog attach="fog" args={["#120B2A", 22, 58]} />
      <ambientLight intensity={0.7} color="#A68CFF" />
      <hemisphereLight args={["#6B4BD6", "#07060C", 1.1]} />
      <pointLight position={[0, 8, -8]} intensity={14} color="#B983FF" distance={22} />
      <pointLight position={[-6, 4, -6]} intensity={6} color="#EDEBA8" distance={12} />
      <Stars radius={70} depth={30} count={2200} factor={4} fade speed={0.6} />
      <VoxelMesh voxels={data.voxels} />
      <Beams />
      <Sparkles count={80} scale={[30, 8, 20]} position={[0, 3, -4]} size={4} speed={0.3} color="#EDEBA8" />
      <CameraRig base={data.anchors.camera} look={[0, 5, -9]} />
    </>
  );
}

export function WorldScene({ world }: { world: WorldId }) {
  switch (world) {
    case "builder":
      return <BuilderWorld />;
    case "netherite":
      return <NetheriteWorld />;
    case "overworld":
      return <OverWorld />;
    case "ggnight":
      return <GGNightWorld />;
    default:
      return <ObsidianWorld />;
  }
}
