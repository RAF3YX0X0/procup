"use client";

import { useEffect, useRef, useState } from "react";
import type { Howl } from "howler";

/** Ambient sound: OFF by default. Howler is only downloaded when the visitor turns sound on. */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  const howl = useRef<Howl | null>(null);

  useEffect(() => () => {
    howl.current?.unload();
  }, []);

  async function toggle() {
    if (on) {
      howl.current?.fade(howl.current.volume(), 0, 400);
      setTimeout(() => howl.current?.pause(), 420);
      setOn(false);
      return;
    }
    if (!howl.current) {
      const { Howl } = await import("howler");
      howl.current = new Howl({ src: ["/audio/ambient-theme.mp3"], loop: true, volume: 0, html5: true });
    }
    howl.current.play();
    howl.current.fade(0, 0.35, 800);
    setOn(true);
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={on} className="btn btn-ghost !min-h-[44px] !px-3" title={on ? "Mute ambient sound" : "Play ambient sound"}>
      <span className="sr-only">{on ? "Sound on. Mute ambient sound" : "Sound off. Play ambient sound"}</span>
      <svg aria-hidden width="20" height="20" viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor">
        <rect x="0" y="3" width="2" height="4" />
        <rect x="2" y="2" width="1" height="6" />
        <rect x="3" y="1" width="1" height="8" />
        {on ? (
          <>
            <rect x="6" y="3" width="1" height="4" />
            <rect x="8" y="1" width="1" height="8" />
          </>
        ) : (
          <>
            <rect x="6" y="3" width="1" height="1" />
            <rect x="7" y="4" width="1" height="2" />
            <rect x="8" y="6" width="1" height="1" />
            <rect x="8" y="3" width="1" height="1" />
            <rect x="6" y="6" width="1" height="1" />
          </>
        )}
      </svg>
    </button>
  );
}
