"use client";

import { useEffect, useState } from "react";
import { LITE_KEY, readLite } from "@/components/world/Lazy3D";

/** Header switch: Lite mode turns the 3D worlds off; switching it off brings them back. */
export function LiteToggle() {
  const [lite, setLite] = useState(false);
  useEffect(() => setLite(readLite()), []);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={lite}
      title={lite ? "Lite mode is on. Switch off for 3D worlds" : "Lite mode: turn off 3D worlds"}
      className={`btn btn-ghost !min-h-[40px] !px-3 !py-2 !text-sm whitespace-nowrap ${lite ? "!border-[var(--w-acc)] !text-[var(--w-acc)]" : ""}`}
      onClick={() => {
        const v = !lite;
        setLite(v);
        try {
          localStorage.setItem(LITE_KEY, v ? "1" : "0");
        } catch {}
        window.dispatchEvent(new Event("procup:lite"));
      }}
    >
      Lite {lite ? "ON" : "OFF"}
    </button>
  );
}
