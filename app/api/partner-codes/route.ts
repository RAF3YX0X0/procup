import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { normalizeCode } from "@/lib/ambassadors";
import { findPartnerCode, supabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/partner-codes?code=PROCUPXPROCOM → whether it is an active society / university partner code.
 * Used by the registration form before the team pays. valid: null means "can't check right now"
 * (the server checks again on submit).
 */
export async function GET(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const rl = rateLimit(`partner-check:${ip}`, 40, 10 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many checks. Please try again in a few minutes." }, { status: 429 });

  const code = normalizeCode(new URL(req.url).searchParams.get("code"));
  const headers = { "Cache-Control": "no-store" };
  if (!code || code.length > 40) return NextResponse.json({ ok: true, valid: false }, { headers });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, valid: null, code }, { headers });

  try {
    const p = await findPartnerCode(code);
    return NextResponse.json(p ? { ok: true, valid: true, code, partner: p.partner, institution: p.institution } : { ok: true, valid: false, code }, { headers });
  } catch (e) {
    console.error("[partner-codes] code check failed", e);
    return NextResponse.json({ ok: true, valid: null, code }, { headers });
  }
}
