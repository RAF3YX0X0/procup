import { NextResponse } from "next/server";
import { enquirySchema, type EnquiryInput } from "@/lib/schemas";
import { rateLimit } from "@/lib/rateLimit";
import { mailConfigured, sendMail, tableHtml } from "@/lib/mail";
import { site } from "@/content/site";

export const runtime = "nodejs";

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

  // Every form goes straight to the society inbox (CodeCraft.Society@jinnah.edu).
  let saved = false;
  if (mailConfigured()) {
    try {
      await sendMail({ to: site.email, replyTo, subject: `[ProCUP 2027] ${subject}`, text, html: tableHtml(subject, rows) });
      saved = true;
    } catch (e) {
      console.error("[enquiry] email failed", e);
    }
  }

  if (saved) return NextResponse.json({ ok: true });
  if (process.env.NODE_ENV !== "production" && !mailConfigured()) {
    console.info(`[enquiry] Email not configured — would email ${site.email}:\n${subject}\n${text}`);
    return NextResponse.json({ ok: true, dev: true });
  }
  return NextResponse.json({ ok: false, error: `Something went wrong. Please email ${site.email}.` }, { status: 503 });
}
