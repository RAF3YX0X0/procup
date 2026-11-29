"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Mark } from "@/components/brand/Mark";

export function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-[#FF8A7A]">
      {msg}
    </p>
  );
}

/** Hidden from people (off-screen, not focusable); bots tend to fill it. */
export function Honeypot({ register }: { register: () => object }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...register()} />
      </label>
    </div>
  );
}

export function Success({ title, children, onReset, resetLabel = "Send another" }: { title: string; children?: ReactNode; onReset?: () => void; resetLabel?: string }) {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="panel pixel-corners flex items-start gap-4 p-6"
    >
      <Mark src="/brand/procup-trophy.svg" size={48} />
      <div>
        <p className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">ACHIEVEMENT UNLOCKED</p>
        <p className="mt-1 font-pixel text-2xl font-bold">{title}</p>
        {children && <div className="mt-2 text-[var(--w-muted)]">{children}</div>}
        {onReset && (
          <button type="button" onClick={onReset} className="mt-4 underline decoration-[var(--w-acc)] decoration-2 underline-offset-4">
            {resetLabel}
          </button>
        )}
      </div>
    </motion.div>
  );
}
