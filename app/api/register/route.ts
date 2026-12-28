import { NextResponse } from "next/server";
import { registrationSchema, feeFor, makeRef, type RegistrationInput } from "@/lib/registration";
type Row = Record<string, string | number | boolean | null | undefined>;
import { rateLimit } from "@/lib/rateLimit";
import { isEarlyBird, isRegistrationOpen } from "@/lib/dates";
import { getCompetition, site, type Competition, type CompetitionId } from "@/content/site";
import {
  CompetitionFullError,
  DuplicateTidError,
  findAmbassador,
  findPartnerCode,
  getCapacity,
  insertRow,
  removeScreenshot,
  supabaseConfigured,
  uploadScreenshot,
} from "@/lib/supabase";
import { esc, mailConfigured, sendMail, tableHtml } from "@/lib/mail";
import { normalizeCode } from "@/lib/ambassadors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const competitionIds: CompetitionId[] = ["build-karo", "logic-lagao"];
const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

function members(d: RegistrationInput) {
  return [d.member1, d.member2, ...(d.hasThird === "Yes" ? [d.member3] : [])].map((m, i) => ({
    name: m.name,
    email: m.email,
    whatsapp: m.whatsapp,
    year: m.year,
    institution: (i > 0 && m.institution) || d.institutionName,
  }));
}

/** Decodes the compressed JPEG data URL from the form; null if it isn't a real JPEG. */
function decodeScreenshot(dataUrl: string): Buffer | null {
  const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  return buf.length > 100 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff ? buf : null;
}

/** One row per team, as label/value pairs for the backup email. */
function toRow(d: RegistrationInput, ref: string, expected: number, screenshot: string, ambassadorName?: string, partnerName?: string): Row {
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
      : { "Preferred language": d.language, "Codeforces / LeetCode / CodeChef handles": d.handles, "Past contests": d.pastContests };

  return {
    Ref: ref,
    Status: "Pending verification",
    "Team name": d.teamName,
    MAJU: d.maju ? "Yes" : "No",
    "Institution type": d.institutionType,
    Institution: d.institutionName,
    City: d.city,
    "Team size": d.hasThird === "Yes" ? 3 : 2,
    ...m(1),
    ...m(2),
    ...m(3),
    "Ambassador code": d.ambassadorCode ? `${d.ambassadorCode}${ambassadorName ? ` (${ambassadorName})` : ""}` : "",
    "Society code": d.societyCode ? `${d.societyCode}${partnerName ? ` (${partnerName})` : ""}` : "",
    "Referred by society": d.referredBy,
    "Heard about ProCUP from": d.heardFrom,
    ...specific,
    "Payment method": d.maju ? "MAJU SFC challan" : "Bank transfer",
    [d.maju ? "Challan ID" : "Transaction ID"]: d.tid,
    "Paid from (account name)": d.maju ? "" : d.payerName,
    "Paid from (mobile)": d.maju ? "" : d.payerMobile,
    "Amount paid (PKR)": d.amountPaid,
    "Expected amount (PKR)": expected,
    "Amount matches": d.amountPaid === expected ? "Yes" : "CHECK",
    "Payment date": d.paymentDate,
    "Payment screenshot": screenshot,
    "Any member under 18": d.under18,
    "Agreed to rules & ID check": "Yes",
  };
}

/** Database row for the registrations table (supabase/schema.sql). */
function toDbRow(d: RegistrationInput, ref: string, expected: number, screenshotPath: string | null) {
  const team = members(d);
  const details =
    d.competition === "build-karo"
      ? { aiLevel: d.aiLevel, techStack: d.techStack, links: d.links, laptops: d.laptops }
      : { language: d.language, handles: d.handles, pastContests: d.pastContests };
  return {
    ref,
    competition: d.competition,
    team_name: d.teamName,
    institution_type: d.institutionType,
    institution: d.institutionName,
    city: d.city,
    team_size: team.length,
    lead_name: d.member1.name,
    lead_email: d.member1.email,
    lead_whatsapp: d.member1.whatsapp,
    members: team,
    ambassador_code: d.ambassadorCode || null,
    society_code: d.societyCode || null,
    referred_by: d.referredBy || null,
    heard_from: d.heardFrom,
    details,
    tid: d.tid,
    // MAJU teams pay an SFC challan: there is no sending account, so record the method and the lead's number.
    payer_name: d.maju ? "MAJU SFC challan" : d.payerName,
    payer_mobile: d.maju ? d.member1.whatsapp : d.payerMobile,
    amount_paid: d.amountPaid,
    expected_amount: expected,
    payment_date: d.paymentDate,
    any_member_under18: d.under18 === "Yes",
    maju: Boolean(d.maju),
    screenshot_path: screenshotPath,
  };
}

/** "Registration confirmed" email to the team, sent from the society mailbox. */
async function sendConfirmation(d: RegistrationInput, c: Competition, ref: string) {
  const team = members(d);
  const subject = `ProCUP 2027 · Your ${c.name} registration is confirmed (${ref})`;
  const rows: [string, string][] = [
    ["Reference", ref],
    ["Competition", `${c.name} (${c.type})`],
    ["Team", d.teamName],
    ["Members", team.map((m) => m.name).join(", ")],
    ["Amount paid", pkr(d.amountPaid)],
    [d.maju ? "Challan ID" : "Transaction ID", d.tid],
    ["When", `${site.event.datesLabel}, ${site.event.hours}`],
    ["Where", site.event.venueFull],
  ];
  const bring = `Every member must bring a CNIC or B-Form and a student ID${c.id === "logic-lagao" ? "" : ", plus a laptop and charger"}.`;
  const minors = d.under18 === "Yes" ? " Members under 18 need a signed guardian consent form at check-in and leave by 6 PM unless a guardian attends." : "";
  const intro = `<p>Hi ${esc(d.member1.name.split(" ")[0])},</p>
<p>We have confirmed your registration for <strong>${esc(c.name)}</strong> at ProCUP 2027. Keep your reference number handy for check-in.</p>`;
  const outro = `<p>${esc(bring + minors)}</p><p>Questions? Just reply to this email.</p><p>See you on the day,<br>MAJU CodeCraft × Tekno Fest</p>`;
  const text = [
    `Hi ${d.member1.name.split(" ")[0]},`,
    "",
    `We have confirmed your registration for ${c.name} at ProCUP 2027. Keep your reference number handy for check-in.`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    bring + minors,
    "Questions? Just reply to this email.",
    "",
    "See you on the day,",
    "MAJU CodeCraft × Tekno Fest",
  ].join("\n");
  const others = team.slice(1).map((m) => m.email).filter((e): e is string => Boolean(e) && e!.toLowerCase() !== d.member1.email.toLowerCase());
  await sendMail({
    to: d.member1.email,
    cc: others,
    replyTo: site.email,
    subject,
    text,
    html: tableHtml(`${c.name} registration confirmed`, rows, intro, "MAJU CodeCraft · " + site.email).replace("</table>", `</table>${outro}`),
  });
}

/** GET /api/register?competition=build-karo → spots left, so the form can show "full" before anyone fills it in. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("competition") as CompetitionId | null;
  if (!id || !competitionIds.includes(id)) return NextResponse.json({ ok: false, error: "Unknown competition." }, { status: 400 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, known: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    const cap = await getCapacity(id);
    if (!cap) return NextResponse.json({ ok: true, known: false });
    return NextResponse.json(
      { ok: true, known: true, max: cap.max_teams, taken: cap.taken, remaining: cap.remaining, full: cap.remaining <= 0 },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("[register] capacity read failed", e);
    return NextResponse.json({ ok: true, known: false });
  }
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
  // Bank screenshot, or a photo of the paid SFC challan for MAJU teams. Required for everyone.
  const shot = d.screenshot ? decodeScreenshot(d.screenshot) : null;
  if (!shot) return NextResponse.json({ ok: false, error: `The ${d.maju ? "challan photo" : "payment screenshot"} couldn't be read. Please attach it again.`, issues: { screenshot: ["Attach it again"] } }, { status: 400 });

  // Ambassador code: must belong to an active ambassador. Counts toward their total any time;
  // takes PKR off only after early bird (feeFor).
  d.ambassadorCode = normalizeCode(d.ambassadorCode) || undefined;
  let ambassadorName: string | undefined;
  if (d.ambassadorCode && supabaseConfigured()) {
    try {
      const a = await findAmbassador(d.ambassadorCode);
      if (!a) {
        return NextResponse.json(
          { ok: false, error: "That ambassador code isn't valid. Check it with your ambassador, or leave it empty.", issues: { ambassadorCode: ["Unknown code"] } },
          { status: 400 },
        );
      }
      ambassadorName = a.name;
    } catch (e) {
      // Don't block a paying team if the lookup fails: keep the code, the team can be checked in the CRM.
      console.error("[register] ambassador lookup failed", e);
    }
  }

  // Society / university partner code: must be an active row in partner_codes (supabase/partner-codes.sql).
  d.societyCode = normalizeCode(d.societyCode) || undefined;
  let partnerName: string | undefined;
  if (d.societyCode && supabaseConfigured()) {
    try {
      const p = await findPartnerCode(d.societyCode);
      if (!p) {
        return NextResponse.json(
          { ok: false, error: "That society code isn't valid. Check it with your society, or leave it empty.", issues: { societyCode: ["Unknown code"] } },
          { status: 400 },
        );
      }
      partnerName = p.partner;
    } catch (e) {
      // Don't block a paying team if the lookup fails; the database trigger re-checks the code.
      console.error("[register] partner code lookup failed", e);
    }
  }

  const c = getCompetition(d.competition);
  const hasCode = Boolean(d.ambassadorCode || d.societyCode) && !isEarlyBird();
  const expected = feeFor(c, { maju: d.maju, hasCode });
  const ref = makeRef(d.competition);
  const shotFile = shot ? `${d.competition}/${ref}.jpg` : null;
  let saved = false;

  // 1) Supabase (primary record; the database enforces the team cap). Screenshot first, then the row.
  if (supabaseConfigured()) {
    let uploaded = false;
    try {
      if (shot && shotFile) {
        await uploadScreenshot(shotFile, shot);
        uploaded = true;
      }
      await insertRow("registrations", toDbRow(d, ref, expected, shotFile));
      saved = true;
    } catch (e) {
      if (uploaded && shotFile) await removeScreenshot(shotFile);
      if (e instanceof CompetitionFullError) {
        return NextResponse.json(
          { ok: false, full: true, error: `Sorry, ${c.name} is full: all ${c.teams} team spots have been taken. Questions? Email ${site.email}.` },
          { status: 409 },
        );
      }
      if (e instanceof DuplicateTidError) {
        return NextResponse.json(
          { ok: false, error: `This ${d.maju ? "challan" : "transaction"} ID has already been used for a registration. If that's a mistake, email ${site.email}.`, issues: { tid: ["Already used"] } },
          { status: 409 },
        );
      }
      console.error("[register] supabase save failed", e);
      // fall through to the backup email so the registration isn't lost
    }
  }

  const inDb = saved;
  const row = toRow(d, ref, expected, inDb ? `payment-screenshots/${shotFile}` : "Attached to this email", ambassadorName, partnerName);

  // 2) If the screenshot isn't in Supabase, email the whole registration (with the screenshot) to the society.
  if (!inDb && mailConfigured()) {
    try {
      const rows = Object.entries(row).map(([k, v]) => [k, String(v ?? "")] as [string, string]);
      await sendMail({
        to: site.email,
        replyTo: d.member1.email,
        subject: `[ProCUP 2027] ${c.name} registration ${ref}: ${d.teamName}${supabaseConfigured() ? " (database save FAILED: add manually)" : ""}`,
        text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
        html: tableHtml(`${c.name} registration ${ref}`, rows),
        attachments: shot ? [{ filename: `${ref}-${d.maju ? "challan" : "payment"}.jpg`, content: shot, contentType: "image/jpeg" }] : undefined,
      });
      saved = true;
    } catch (e) {
      console.error("[register] email fallback failed", e);
    }
  }

  if (saved) {
    if (mailConfigured()) await sendConfirmation(d, c, ref).catch((e) => console.error("[register] confirmation email failed", e));
    return NextResponse.json({ ok: true, ref, expected });
  }

  if (process.env.NODE_ENV !== "production" && !supabaseConfigured()) {
    console.info(`[register] Supabase not configured — would save to "${c.name}" (screenshot ${shot?.length ?? 0} bytes):\n`, { ...row, "Payment screenshot": `${shot?.length ?? 0} bytes` });
    return NextResponse.json({ ok: true, ref, expected, dev: true });
  }
  return NextResponse.json(
    { ok: false, error: `We couldn't save your registration right now. Please try again, or email ${site.email}.` },
    { status: 503 },
  );
}
