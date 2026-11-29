import "server-only";

/**
 * Appends one row to a tab in the ProCUP Google Sheet, via the Apps Script web app in
 * integrations/google-sheets/Code.gs (setup steps in integrations/google-sheets/README.md).
 *
 * Env:
 *   GOOGLE_SHEETS_WEBHOOK_URL  the Apps Script web app URL (…/exec)
 *   GOOGLE_SHEETS_SECRET       shared secret, must match SECRET in the script's properties
 *
 * The script creates the tab and header row on first use and adds new columns automatically,
 * so the column order here is the column order in the sheet.
 */
export type Row = Record<string, string | number | boolean | null | undefined>;

export const sheetsConfigured = () => Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL && process.env.GOOGLE_SHEETS_SECRET);

/** Timestamp in Pakistan time, e.g. "2026-12-01 14:05:09". */
export function pktNow() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Karachi" });
}

export async function appendRow(tab: string, row: Row): Promise<void> {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const secret = process.env.GOOGLE_SHEETS_SECRET;
  if (!url || !secret) throw new Error("Google Sheets is not configured");

  const record: Record<string, string> = { "Submitted at (PKT)": pktNow() };
  for (const [k, v] of Object.entries(row)) record[k] = v === null || v === undefined ? "" : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    // Apps Script answers POST with a redirect to the result; fetch follows it.
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, tab, record }),
      redirect: "follow",
      signal: ctrl.signal,
      cache: "no-store",
    });
    const text = await res.text();
    let data: { ok?: boolean; error?: string } = {};
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Unexpected response from Google Sheets (${res.status})`);
    }
    if (!data.ok) throw new Error(data.error || "Google Sheets rejected the row");
  } finally {
    clearTimeout(timer);
  }
}
