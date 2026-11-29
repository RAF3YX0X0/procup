"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { NotifyForm as NotifyFormT } from "./NotifyForm";

const NotifyForm = dynamic(() => import("./NotifyForm").then((m) => m.NotifyForm), {
  loading: () => <div className="h-[84px]" aria-hidden />,
});

/**
 * Notify-me form whose code (react-hook-form + zod) loads after the page is idle
 * or when it nears the viewport, whichever comes first. Keeps hydration light.
 */
export function LazyNotifyForm(props: ComponentProps<typeof NotifyFormT>) {
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const go = () => setReady(true);
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const id = idle ? idle(go, { timeout: 3000 }) : window.setTimeout(go, 1500);
    const el = ref.current;
    const io = el ? new IntersectionObserver(([e]) => e.isIntersecting && go(), { rootMargin: "200px" }) : null;
    if (el) io?.observe(el);
    const onFocus = () => go();
    el?.addEventListener("pointerenter", onFocus, { once: true });
    return () => {
      io?.disconnect();
      if (!idle) clearTimeout(id);
    };
  }, []);
  return (
    <div ref={ref} className="min-h-[84px]">
      {ready ? (
        <NotifyForm {...props} />
      ) : (
        <div aria-hidden>
          <span className="label">Your email</span>
          <div className="flex flex-col gap-2 sm:flex-row">
            <span className="field flex-1 text-[var(--w-muted)]">you@example.com</span>
            <span className="btn btn-primary">{props.label ?? "Notify me"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
