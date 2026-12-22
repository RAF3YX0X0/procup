/**
 * Brand ambassador codes, shared by the website and the API.
 *
 * Format: PC-<name initials>-<institution initials>-<serial>, e.g. PC-DR-MUET-01.
 * The serial is global and assigned by the database (supabase/schema.sql → create_ambassador),
 * so two people applying at the same moment never get the same number.
 */

/** Uppercase, no spaces: "pc-dr-muet-01 " → "PC-DR-MUET-01". */
export const normalizeCode = (code: string | undefined | null) => (code ?? "").toUpperCase().replace(/\s+/g, "");

/** Looks like an ambassador code (cheap check before asking the database). */
export const looksLikeAmbassadorCode = (code: string) => /^PC-[A-Z]{1,5}-[A-Z]{1,6}-\d{2,4}$/.test(normalizeCode(code));

/** "Fatima Raza Khan" → "FRK", "Aisha.A.Siddiqui" → "AAS", "Qurratulain" → "Q". */
export function nameInitials(name: string) {
  const letters = name
    .split(/[\s.\-_']+/)
    .map((w) => w.replace(/[^A-Za-z]/g, ""))
    .filter(Boolean)
    .map((w) => w[0].toUpperCase());
  return (letters.join("") || "X").slice(0, 4);
}

/** Well-known short names, so codes read the way students say them. Keys are lowercased, punctuation removed. */
const INSTITUTION_ALIASES: Record<string, string> = {
  "university of karachi": "KU",
  "karachi university": "KU",
  "mohammad ali jinnah university": "MAJU",
  "muhammad ali jinnah university": "MAJU",
  "institute of business management": "IOBM",
  "institute of business administration": "IBA",
  "ned university of engineering and technology": "NED",
  "ned university": "NED",
  "national university of computer and emerging sciences": "FAST",
  "habib university": "HU",
  "aga khan university": "AKU",
  "dow university of health sciences": "DUHS",
  "sir syed university of engineering and technology": "SSUET",
  "dha suffa university": "DSU",
  "bahria university": "BU",
  "iqra university": "IU",
};

const SMALL_WORDS = new Set(["of", "the", "and", "for", "in", "at", "&"]);

/**
 * "University of Karachi (UBIT)" → "KU", "MUET SZAB Khairpur" → "MUET",
 * "Government College for Men Nazimabad" → "GCMN".
 */
export function institutionInitials(institution: string) {
  const plain = institution.replace(/\(.*?\)/g, " ").replace(/[^A-Za-z&\s]/g, " ").replace(/\s+/g, " ").trim();
  const alias = INSTITUTION_ALIASES[plain.toLowerCase()];
  if (alias) return alias;
  // An acronym already in the name (MUET, NED, FAST…) is what people call it.
  const acronym = plain.split(" ").find((w) => w.length >= 2 && w.length <= 6 && w === w.toUpperCase());
  if (acronym) return acronym;
  const letters = plain
    .split(" ")
    .filter((w) => w && !SMALL_WORDS.has(w.toLowerCase()))
    .map((w) => w[0].toUpperCase());
  return (letters.join("") || "X").slice(0, 5);
}

/** Registrations an ambassador needs for the shield. */
export const AMBASSADOR_TARGET = 15;

export type LeaderboardEntry = {
  rank: number;
  name: string;
  institution: string;
  registrations: number;
};

/**
 * Standard competition ranking (1, 2, 2, 4): ties share a rank, ordered by name within a tie.
 */
export function rankEntries(rows: { name: string; institution: string; registrations: number }[]): LeaderboardEntry[] {
  const sorted = [...rows].sort((a, b) => b.registrations - a.registrations || a.name.localeCompare(b.name));
  let rank = 0;
  return sorted.map((r, i) => {
    if (i === 0 || r.registrations !== sorted[i - 1].registrations) rank = i + 1;
    return { rank, name: r.name, institution: r.institution, registrations: r.registrations };
  });
}
