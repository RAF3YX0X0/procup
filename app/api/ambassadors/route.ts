import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { looksLikeAmbassadorCode, normalizeCode } from "@/lib/ambassadors";
import { findAmbassador, supabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/ambassadors?code=PC-DR-MUET-01 → whether the code belongs to an active ambassador.
 * Used by the registration form to confirm a code before the team pays. valid: null means
 * "can't check right now" (the server checks again on submit).
 */
export async function GET(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const rl = rateLimit(`ambassador-check:${ip}`, 40, 10 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many checks. Please try again in a few minutes." }, { status: 429 });

  const code = normalizeCode(new URL(req.url).searchParams.get("code"));
  const headers = { "Cache-Control": "no-store" };
  if (!code) return NextResponse.json({ ok: true, valid: false }, { headers });
  if (!looksLikeAmbassadorCode(code)) return NextResponse.json({ ok: true, valid: false, code }, { headers });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, valid: null, code }, { headers });

  try {
    const a = await findAmbassador(code);
    return NextResponse.json(a ? { ok: true, valid: true, code, name: a.name, institution: a.institution } : { ok: true, valid: false, code }, { headers });
  } catch (e) {
    console.error("[ambassadors] code check failed", e);
    return NextResponse.json({ ok: true, valid: null, code }, { headers });
  }
}
