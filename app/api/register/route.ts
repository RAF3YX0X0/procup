import { NextResponse } from "next/server";
import { Resend } from "resend";
import { registrationSchema, expectedFee, makeRef, type RegistrationInput } from "@/lib/registration";
import { appendRow, sheetsConfigured, type Row } from "@/lib/sheets";
import { rateLimit } from "@/lib/rateLimit";
import { isRegistrationOpen } from "@/lib/dates";
import { getCompetition, payment, site } from "@/content/site";

export const runtime = "nodejs";

/** One row per team, in the column order the sheet will use. */
function toRow(d: RegistrationInput, ref: string, expected: number): Row {
  const m = (n: 1 | 2 | 3) => {
    const x = n === 1 ? d.member1 : n === 2 ? d.member2 : d.member3;
    const on = n < 3 || d.hasThird === "Yes";
    return {
      [`Member ${n} name`]: on ? x.name : "",
      [`Member ${n} email`]: on ? x.email : "",
      [`Member ${n} WhatsApp`]: on ? x.whatsapp : "",
      [`Member ${n} class/year`]: on ? x.year : "",
      ...(n > 1 ? { [`Member ${n} institution (if different)`]: on ? x.institution : "" } : {}),
    };
  };
  const specific: Row =
    d.competition === "build-karo"
      ? { "AI/ML experience": d.aiLevel, "Tech stack": d.techStack, "GitHub / portfolio": d.links, "Every member brings a laptop": d.laptops }
      : d.competition === "logic-lagao"
        ? { "Preferred language": d.language, "Codeforces / LeetCode / CodeChef handles": d.handles, "Past contests": d.pastContests }
        : { "Fintech areas": d.fintechAreas?.join(", "), "Team skills": d.skills?.join(", "), "Every member brings a laptop": d.laptops };

  return {
    Ref: ref,
    Status: "Pending verification",
    "Team name": d.teamName,
    "Institution type": d.institutionType,
    Institution: d.institutionName,
    City: d.city,
    "Team size": d.hasThird === "Yes" ? 3 : 2,
    ...m(1),
    ...m(2),
    ...m(3),
    "Ambassador code": d.ambassadorCode,
    "Society code": d.societyCode,
    "Referred by society": d.referredBy,
    "Heard about ProCUP from": d.heardFrom,
    ...specific,
    "Transaction ID": d.tid,
    "Paid from (account name)": d.payerName,
    "Paid from (mobile)": d.payerMobile,
    "Amount paid (PKR)": d.amountPaid,
    "Expected amount (PKR)": expected,
    "Amount matches": d.amountPaid === expected ? "Yes" : "CHECK",
    "Payment date": d.paymentDate,
    "Screenshot sent on WhatsApp": "Yes",
    "Any member under 18": d.under18,
    "Agreed to rules & ID check": "Yes",
  };
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  // Generous: whole teams often register from the same campus Wi-Fi.
  const rl = rateLimit(`register:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many registrations from this network. Please try again in a few minutes." }, { status: 429 });

  if (!isRegistrationOpen()) {
    return NextResponse.json({ ok: false, error: `Registrations closed on ${site.event.registrationClosesLabel}.` }, { status: 410 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  if (body && typeof body === "object" && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true, ref: "OK" }); // honeypot
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please check the form.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const d = parsed.data;
  const c = getCompetition(d.competition);
  const expected = expectedFee(c, Boolean(d.ambassadorCode || d.societyCode));
  const ref = makeRef(d.competition);
  const row = toRow(d, ref, expected);

  // 1) Google Sheet (primary record)
  if (sheetsConfigured()) {
    try {
      await appendRow(c.name, row);
      return NextResponse.json({ ok: true, ref, expected });
    } catch (e) {
      console.error("[register] sheet append failed", e);
      // fall through to email so the registration isn't lost
    }
  }

  // 2) Fallback: email the registration to the society
  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      const text = Object.entries(row)
        .map(([k, v]) => `${k}: ${v ?? ""}`)
        .join("\n");
      const { error } = await new Resend(key).emails.send({
        from: process.env.RESEND_FROM || "ProCUP 2027 <onboarding@resend.dev>",
        to: [site.email],
        replyTo: d.member1.email,
        subject: `[ProCUP 2027] ${c.name} registration ${ref}: ${d.teamName}${sheetsConfigured() ? " (sheet append FAILED)" : ""}`,
        text,
      });
      if (error) throw new Error(error.message);
      return NextResponse.json({ ok: true, ref, expected });
    } catch (e) {
      console.error("[register] email fallback failed", e);
    }
  }

  if (process.env.NODE_ENV !== "production" && !sheetsConfigured()) {
    console.info(`[register] Sheets/Resend not configured — would save to tab "${c.name}":\n`, row);
    return NextResponse.json({ ok: true, ref, expected, dev: true });
  }
  return NextResponse.json(
    { ok: false, error: `We couldn't save your registration right now. Please try again, or WhatsApp ${payment.whatsapp}.` },
    { status: 503 },
  );
}
