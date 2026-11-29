/**
 * Team registration: questions, validation and fee logic shared by the website form
 * (components/forms/RegistrationForm.tsx) and the API (app/api/register/route.ts).
 * Mirrors the ProCUP 2027 Microsoft Forms, with member 3 made consistent across competitions.
 */
import { z } from "zod";
import { payment, type Competition, type CompetitionId } from "@/content/site";

export const institutionTypes = ["College", "University", "Self-taught / other"] as const;
export const heardFromOptions = ["Instagram", "LinkedIn", "Outreach drive at my college", "Brand ambassador", "A society", "A friend", "Tekno Fest", "Other"] as const;
export const yesNo = ["Yes", "No"] as const;
export const aiLevels = ["Beginner", "Intermediate", "Advanced"] as const;
export const languages = ["C++", "Java", "Python"] as const;
export const fintechAreas = ["Payments", "Saving", "Lending", "Financial inclusion", "Islamic fintech"] as const;
export const skills = ["Development", "Design", "Business"] as const;

const req = (msg: string, max = 120) => z.string().trim().min(1, msg).max(max);
const opt = (max = 300) => z.string().trim().max(max).optional().or(z.literal(""));
const phoneRe = /^[+()\-\s0-9]{7,20}$/;
const choose = "Please choose one";

export const memberSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(100),
  email: z.string().trim().email("Enter a valid email").max(200),
  whatsapp: z.string().trim().regex(phoneRe, "Enter a WhatsApp number, e.g. 0300 1234567"),
  year: req("Enter class or year", 60),
  institution: opt(150),
});

const emptyMember = z.object({ name: opt(), email: opt(), whatsapp: opt(), year: opt(), institution: opt() });

export const registrationSchema = z
  .object({
    competition: z.enum(["build-karo", "logic-lagao", "finovate"]),
    teamName: z.string().trim().min(2, "Enter your team name").max(80),
    institutionType: z.enum(institutionTypes, { errorMap: () => ({ message: choose }) }),
    institutionName: req("Enter your college or university", 150),
    city: req("Enter your city", 80),

    member1: memberSchema,
    member2: memberSchema,
    hasThird: z.enum(yesNo, { errorMap: () => ({ message: choose }) }),
    member3: emptyMember,

    ambassadorCode: opt(40),
    societyCode: opt(40),
    referredBy: opt(200),
    heardFrom: z.enum(heardFromOptions, { errorMap: () => ({ message: choose }) }),

    // Build Karo
    aiLevel: z.enum(aiLevels).optional(),
    techStack: opt(500),
    links: opt(500),
    // Build Karo + Finovate
    laptops: z.enum(yesNo).optional(),
    // Logic Lagao
    handles: opt(500),
    language: z.enum(languages).optional(),
    pastContests: opt(500),
    // Finovate
    fintechAreas: z.array(z.enum(fintechAreas)).optional(),
    skills: z.array(z.enum(skills)).optional(),

    tid: z.string().trim().min(4, "Enter the transaction ID").max(60),
    payerName: req("Enter the account name", 100),
    payerMobile: z.string().trim().regex(phoneRe, "Enter the mobile number"),
    amountPaid: z.coerce.number({ invalid_type_error: "Enter the amount in PKR" }).int("Whole rupees only").positive("Enter the amount in PKR").max(100000),
    paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the payment date"),
    screenshotSent: z.literal(true, { errorMap: () => ({ message: "Please confirm" }) }),

    under18: z.enum(yesNo, { errorMap: () => ({ message: choose }) }),
    confirm: z.literal(true, { errorMap: () => ({ message: "Please confirm to register" }) }),
    website: z.string().max(0).optional().or(z.literal("")), // honeypot
  })
  .superRefine((d, ctx) => {
    for (const i of crossFieldIssues(d)) ctx.addIssue({ code: "custom", path: i.path, message: i.message });
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;

/**
 * Checks that depend on other answers (third member, one discount, per-competition questions).
 * Zod skips refinements while any field is invalid, so the multi-step form also calls this directly
 * for the step it is validating.
 */
export function crossFieldIssues(d: Partial<RegistrationInput>): { path: (string | number)[]; message: string }[] {
  const out: { path: (string | number)[]; message: string }[] = [];
  if (d.hasThird === "Yes") {
    const r = memberSchema.safeParse(d.member3 ?? {});
    if (!r.success) for (const i of r.error.issues) out.push({ path: ["member3", ...i.path], message: i.message });
  }
  if (d.ambassadorCode?.trim() && d.societyCode?.trim()) {
    out.push({ path: ["societyCode"], message: "One discount per team: use an ambassador code or a society code, not both" });
  }
  const need = (cond: unknown, path: string, message = choose) => {
    if (!cond) out.push({ path: [path], message });
  };
  if (d.competition === "build-karo") {
    need(d.aiLevel, "aiLevel");
    need(d.techStack && d.techStack.trim().length >= 2, "techStack", "Tell us your team's tech stack");
    need(d.laptops, "laptops");
  }
  if (d.competition === "logic-lagao") need(d.language, "language");
  if (d.competition === "finovate") {
    need(d.fintechAreas?.length, "fintechAreas", "Pick at least one");
    need(d.skills?.length, "skills", "Pick at least one");
    need(d.laptops, "laptops");
  }
  return out;
}

/** Fee owed: the competition fee, minus 10% when a code is used. */
export function expectedFee(c: Pick<Competition, "feeAmount">, hasCode: boolean) {
  return hasCode ? Math.round(c.feeAmount * (1 - payment.discountPercent / 100)) : c.feeAmount;
}

/** Short, readable reference (no 0/O/1/I), e.g. BK-7F3KQ. */
export function makeRef(id: CompetitionId) {
  const prefix = { "build-karo": "BK", "logic-lagao": "LL", finovate: "FN" }[id];
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

/** Fields validated on each step of the website form. */
export function stepFields(id: CompetitionId): { title: string; fields: string[] }[] {
  const about =
    id === "build-karo"
      ? ["aiLevel", "techStack", "links", "laptops", "heardFrom"]
      : id === "logic-lagao"
        ? ["language", "handles", "pastContests", "heardFrom"]
        : ["fintechAreas", "skills", "laptops", "heardFrom"];
  return [
    { title: "Team", fields: ["teamName", "institutionType", "institutionName", "city"] },
    { title: "Members", fields: ["member1", "member2", "hasThird", "member3"] },
    { title: "Your team", fields: about },
    { title: "Payment", fields: ["ambassadorCode", "societyCode", "referredBy", "tid", "payerName", "payerMobile", "amountPaid", "paymentDate", "screenshotSent"] },
    { title: "Confirm", fields: ["under18", "confirm"] },
  ];
}
