import { NextResponse } from "next/server";
import { Resend } from "resend";
import { enquirySchema, type EnquiryInput } from "@/lib/schemas";
import { rateLimit } from "@/lib/rateLimit";
import { appendRow, sheetsConfigured } from "@/lib/sheets";
import { site } from "@/content/site";

export const runtime = "nodejs";

/** Google Sheet tab per form. */
const tabs: Record<EnquiryInput["kind"], string> = {
  sponsor: "Sponsor enquiries",
  contact: "Contact",
  ambassador: "Brand ambassadors",
  notify: "Notify me",
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function compose(d: EnquiryInput): { subject: string; rows: [string, string][]; replyTo: string } {
  switch (d.kind) {
    case "sponsor":
      return {
        subject: `Sponsorship enquiry: ${d.company}${d.wantsDeck ? " (deck requested)" : ""}`,
        replyTo: d.email,
        rows: [
          ["Name", d.name],
          ["Company", d.company],
          ["Designation", d.designation || "—"],
          ["Email", d.email],
          ["Phone", d.phone || "—"],
          ["Partnership interest", d.interests.join(", ")],
          ["Sponsorship deck requested", d.wantsDeck ? "Yes" : "No"],
          ["Message", d.message || "—"],
        ],
      };
    case "contact":
      return {
        subject: `Website contact: ${d.subject || d.name}`,
        replyTo: d.email,
        rows: [
          ["Name", d.name],
          ["Email", d.email],
          ["Subject", d.subject || "—"],
          ["Message", d.message],
        ],
      };
    case "ambassador":
      return {
        subject: `Brand ambassador application: ${d.name} (${d.institution})`,
        replyTo: d.email,
        rows: [
          ["Name", d.name],
          ["Email", d.email],
          ["WhatsApp", d.phone],
          ["College / university", d.institution],
          ["City", d.city],
          ["Level", d.level],
          ["Year / class", d.year || "—"],
          ["Instagram / LinkedIn", d.social || "—"],
          ["Why", d.why],
        ],
      };
    case "notify":
      return {
        subject: `Notify me: ${d.topic}`,
        replyTo: d.email,
        rows: [
          ["Email", d.email],
          ["Wants updates about", d.topic],
        ],
      };
  }
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const rl = rateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please try again in a few minutes." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: pretend success for bots, send nothing.
  if (body && typeof body === "object" && "website" in body && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please check the form.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { subject, rows, replyTo } = compose(parsed.data);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html = `<div style="font-family:system-ui,sans-serif"><h2 style="margin:0 0 12px">${esc(subject)}</h2><table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="vertical-align:top;color:#666">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("")}</table><p style="color:#999;font-size:12px">Sent from the ProCUP 2027 website.</p></div>`;

  // Save to the Google Sheet and email the society; succeed if either worked.
  let saved = false;
  if (sheetsConfigured()) {
    try {
      await appendRow(tabs[parsed.data.kind], Object.fromEntries(rows));
      saved = true;
    } catch (e) {
      console.error("[enquiry] sheet append failed", e);
    }
  }

  const key = process.env.RESEND_API_KEY;
  // Notify-me signups only go to the sheet (no email per signup) when the sheet is set up.
  const shouldEmail = key && !(saved && parsed.data.kind === "notify");
  if (shouldEmail) {
    try {
      const { error } = await new Resend(key).emails.send({
        from: process.env.RESEND_FROM || "ProCUP 2027 <onboarding@resend.dev>",
        to: [site.email],
        replyTo,
        subject: `[ProCUP 2027] ${subject}`,
        text,
        html,
      });
      if (error) throw new Error(error.message);
      saved = true;
    } catch (e) {
      console.error("[enquiry] email failed", e);
    }
  }

  if (saved) return NextResponse.json({ ok: true });
  if (process.env.NODE_ENV !== "production" && !sheetsConfigured() && !key) {
    console.info(`[enquiry] Sheets/Resend not configured — would save to tab "${tabs[parsed.data.kind]}":
${subject}
${text}`);
    return NextResponse.json({ ok: true, dev: true });
  }
  return NextResponse.json({ ok: false, error: `Something went wrong. Please email ${site.email}.` }, { status: 503 });
}
