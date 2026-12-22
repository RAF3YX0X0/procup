"use client";

import { useState } from "react";

export type SendState = { status: "idle" | "sending" | "sent" | "error"; error?: string; data?: Record<string, unknown> };

export function useEnquiry() {
  const [state, setState] = useState<SendState>({ status: "idle" });
  async function send(payload: Record<string, unknown>) {
    setState({ status: "sending" });
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string } & Record<string, unknown>;
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setState({ status: "sent", data });
      return true;
    } catch (e) {
      setState({ status: "error", error: e instanceof Error ? e.message : "Something went wrong." });
      return false;
    }
  }
  return { state, send, reset: () => setState({ status: "idle" }) };
}
