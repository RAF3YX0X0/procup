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
