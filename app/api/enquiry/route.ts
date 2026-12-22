import { NextResponse } from "next/server";
import { enquirySchema, type AmbassadorInput, type EnquiryInput } from "@/lib/schemas";
import { rateLimit } from "@/lib/rateLimit";
import { esc, mailConfigured, sendMail, tableHtml } from "@/lib/mail";
import { payment, site } from "@/content/site";
import { AMBASSADOR_TARGET, institutionInitials, nameInitials } from "@/lib/ambassadors";
import { createAmbassador, supabaseConfigured } from "@/lib/supabase";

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

  if (parsed.data.kind === "ambassador") return ambassador(parsed.data);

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

/** Email to a new ambassador with their code. */
async function sendAmbassadorWelcome(d: AmbassadorInput, code: string) {
  const first = d.name.split(" ")[0];
  const lines = [
    `Share this code with teams from your campus. Registrations only count toward your total when the team enters your code in the registration form.`,
    `Target: ${AMBASSADOR_TARGET} registrations (across Build Karo, Logic Lagao and Finovate). Hit it and you are eligible for a shield, presented on stage at the closing ceremony.`,
    `The #1 ambassador with the most registrations gets a cash prize at the closing ceremony.`,
    `Until early bird ends on ${payment.earlyBirdEndsLabel}, teams pay the early-bird price and your code still counts toward your total. After that, your code also takes PKR ${payment.codeDiscount} off each team's registration.`,
    `Every ambassador is welcome at the event. You can follow the rankings at ${site.url}/ambassadors#rankings.`,
  ];
  const intro = `<p>Hi ${esc(first)},</p><p>Welcome to the ProCUP 2027 Brand Ambassador crew! Your ambassador code is:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:2px;color:#FF6B1A;margin:8px 0 16px">${esc(code)}</p>
${lines.map((l) => `<p>${esc(l)}</p>`).join("")}<p>Questions? Just reply to this email.</p><p>MAJU CodeCraft × Tekno Fest</p>`;
  await sendMail({
    to: d.email,
    replyTo: site.email,
    subject: `ProCUP 2027 · Your brand ambassador code: ${code}`,
    text: [`Hi ${first},`, "", "Welcome to the ProCUP 2027 Brand Ambassador crew! Your ambassador code is:", "", code, "", ...lines, "", "Questions? Just reply to this email.", "", "MAJU CodeCraft × Tekno Fest"].join("\n"),
    html: tableHtml("Your ambassador code", [], intro, "MAJU CodeCraft · " + site.email).replace('<table cellpadding="6" style="border-collapse:collapse"></table>', ""),
  });
}

/** Brand ambassador application: assign a code (database), tell the society, send the code to the ambassador. */
async function ambassador(d: AmbassadorInput) {
  let code: string | null = null;
  let existed = false;
  if (supabaseConfigured()) {
    try {
      const a = await createAmbassador({ ...d, nameInitials: nameInitials(d.name), institutionInitials: institutionInitials(d.institution) });
      code = a.code;
      existed = a.existed;
    } catch (e) {
      console.error("[enquiry] ambassador save failed", e);
    }
  }

  const { subject, rows, replyTo } = compose(d);
  const allRows: [string, string][] = [["Ambassador code", code ? `${code}${existed ? " (already registered with this email)" : ""}` : "NOT ASSIGNED (database save failed: add manually)"], ...rows];
  let emailed = false;
  if (mailConfigured()) {
    try {
      await sendMail({ to: site.email, replyTo, subject: `[ProCUP 2027] ${subject}${code ? ` · ${code}` : ""}`, text: allRows.map(([k, v]) => `${k}: ${v}`).join("\n"), html: tableHtml(subject, allRows) });
      emailed = true;
    } catch (e) {
      console.error("[enquiry] ambassador email failed", e);
    }
    if (code) await sendAmbassadorWelcome(d, code).catch((e) => console.error("[enquiry] ambassador welcome email failed", e));
  }

  if (code || emailed) return NextResponse.json({ ok: true, code, existed });
  if (process.env.NODE_ENV !== "production" && !supabaseConfigured() && !mailConfigured()) {
    console.info(`[enquiry] Supabase and email not configured — would add ambassador:\n`, allRows);
    return NextResponse.json({ ok: true, dev: true, code: `PC-${nameInitials(d.name)}-${institutionInitials(d.institution)}-00` });
  }
  return NextResponse.json({ ok: false, error: `Something went wrong. Please email ${site.email}.` }, { status: 503 });
}
