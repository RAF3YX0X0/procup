"use client";

import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { WorldScene } from "./Worlds";
import type { WorldId } from "@/content/site";

/** The 3D layer. Loaded lazily (never on the server, never on low-end devices). */
export default function WorldCanvas({ world, onReady }: { world: WorldId; onReady?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [dpr, setDpr] = useState(1.25);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={dpr}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 50, position: [0, 6, 14], near: 0.1, far: 200 }}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        onCreated={(state) => {
          if (process.env.NODE_ENV !== "production") (window as unknown as { __r3f: unknown }).__r3f = state;
          requestAnimationFrame(() => onReady?.());
        }}
        aria-hidden
      >
        <PerformanceMonitor onDecline={() => setDpr(0.75)} onIncline={() => setDpr(1.25)} flipflops={3} />
        <WorldScene world={world} />
      </Canvas>
    </div>
  );
}
