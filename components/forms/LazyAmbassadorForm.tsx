"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const AmbassadorForm = dynamic(() => import("./AmbassadorForm").then((m) => m.AmbassadorForm), {
  loading: () => <div className="h-[720px]" aria-hidden />,
});

/** Loads the form code (react-hook-form + zod) only when the form nears the viewport or the page is idle. */
export function LazyAmbassadorForm() {
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const go = () => setReady(true);
    const el = ref.current;
    const io = el ? new IntersectionObserver(([e]) => e.isIntersecting && go(), { rootMargin: "500px" }) : null;
    if (el) io?.observe(el);
    const t = window.setTimeout(go, 4000);
    return () => {
      io?.disconnect();
      clearTimeout(t);
    };
  }, []);
  return (
    <div ref={ref} className="min-h-[720px]">
      {ready ? <AmbassadorForm /> : null}
    </div>
  );
}
