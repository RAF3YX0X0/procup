import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CompetitionId } from "@/content/site";

/**
 * Server-side Supabase client (service role). Tables and the per-competition team caps are defined in
 * supabase/schema.sql; payment screenshots go to the private Storage bucket below. Never import this from a client component: the service-role key bypasses RLS.
 *
 * Env:
 *   SUPABASE_URL               https://<project>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY  Project Settings → API → service_role (secret)
 */
export const supabaseConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!supabaseConfigured()) throw new Error("Supabase is not configured");
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/** Thrown when a competition has reached its team cap (raised by the database trigger). */
export class CompetitionFullError extends Error {}
/** Thrown when the transaction ID was already used by another registration. */
export class DuplicateTidError extends Error {}

type DbError = { code?: string; message: string; details?: string | null };

function check(error: DbError | null, what: string) {
  if (!error) return;
  if (error.message?.includes("COMPETITION_FULL")) throw new CompetitionFullError(error.details || "Competition full");
  if (error.code === "23505" && /tid/i.test(`${error.message} ${error.details ?? ""}`)) throw new DuplicateTidError("Transaction ID already used");
  throw new Error(`[supabase] ${what}: ${error.message}`);
}

export async function insertRow(table: "registrations", row: Record<string, unknown>) {
  const { error } = await supabase().from(table).insert(row);
  check(error, `insert into ${table}`);
}

/** Private Storage bucket for payment screenshots (created by supabase/schema.sql). */
export const SCREENSHOT_BUCKET = "payment-screenshots";

export async function uploadScreenshot(path: string, jpeg: Buffer) {
  const { error } = await supabase().storage.from(SCREENSHOT_BUCKET).upload(path, jpeg, { contentType: "image/jpeg", upsert: false });
  if (error) throw new Error(`[supabase] screenshot upload: ${error.message}`);
}

export async function removeScreenshot(path: string) {
  const { error } = await supabase().storage.from(SCREENSHOT_BUCKET).remove([path]);
  if (error) console.error("[supabase] screenshot cleanup failed", error.message);
}

/** Time-limited link to a screenshot, for the team's emails and sheet (bucket stays private). */
export async function screenshotLink(path: string, seconds = 60 * 60 * 24 * 30) {
  const { data, error } = await supabase().storage.from(SCREENSHOT_BUCKET).createSignedUrl(path, seconds);
  if (error) return null;
  return data.signedUrl;
}

export type Capacity = { competition: CompetitionId; max_teams: number; taken: number; remaining: number };

export async function getCapacity(competition: CompetitionId): Promise<Capacity | null> {
  const { data, error } = await supabase().from("competition_capacity").select("*").eq("competition", competition).maybeSingle();
  check(error, "read capacity");
  return (data as Capacity | null) ?? null;
}

/* ---------- Brand ambassadors (supabase/schema.sql → ambassadors, ambassador_leaderboard) ---------- */

export type Ambassador = { code: string; name: string; institution: string; email: string | null };

/** An active ambassador by code (already normalised), or null if there is none. */
export async function findAmbassador(code: string): Promise<Ambassador | null> {
  const { data, error } = await supabase().from("ambassadors").select("code, name, institution, email").eq("code", code).eq("status", "Active").maybeSingle();
  check(error, "find ambassador");
  return (data as Ambassador | null) ?? null;
}

export type PartnerCode = { code: string; partner: string; institution: string; discount: number };

/** An active university / society partner code (public.partner_codes, supabase/partner-codes.sql), or null. */
export async function findPartnerCode(code: string): Promise<PartnerCode | null> {
  const { data, error } = await supabase().from("partner_codes").select("code, partner, institution, discount").eq("code", code).eq("status", "Active").maybeSingle();
  check(error, "find partner code");
  return (data as PartnerCode | null) ?? null;
}

export type NewAmbassador = {
  name: string;
  email: string;
  phone: string;
  institution: string;
  city: string;
  level: string;
  year?: string;
  social?: string;
  why: string;
  nameInitials: string;
  institutionInitials: string;
};

/** Adds an ambassador with the next code, or returns the existing one for that email (with existed: true). */
export async function createAmbassador(a: NewAmbassador): Promise<Ambassador & { existed: boolean }> {
  const { data, error } = await supabase().rpc("create_ambassador", {
    p_name: a.name,
    p_email: a.email,
    p_phone: a.phone,
    p_institution: a.institution,
    p_city: a.city,
    p_level: a.level,
    p_year: a.year || null,
    p_social: a.social || null,
    p_why: a.why,
    p_name_initials: a.nameInitials,
    p_institution_initials: a.institutionInitials,
  });
  check(error, "create ambassador");
  const row = data as (Ambassador & { created_at: string }) | null;
  if (!row?.code) throw new Error("[supabase] create ambassador: no row returned");
  // A brand-new row was created within the last minute; an older one means this email already had a code.
  const existed = Date.now() - new Date(row.created_at).getTime() > 60_000;
  return { code: row.code, name: row.name, institution: row.institution, email: row.email, existed };
}

/** Active ambassadors with their registration counts (rejected teams excluded). */
export async function getAmbassadorCounts(): Promise<{ name: string; institution: string; registrations: number }[]> {
  const { data, error } = await supabase().from("ambassador_leaderboard").select("name, institution, registrations").eq("status", "Active");
  check(error, "read ambassador leaderboard");
  return (data as { name: string; institution: string; registrations: number }[] | null) ?? [];
}
