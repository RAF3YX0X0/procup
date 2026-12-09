import type { Metadata } from "next";
import { CompetitionPage } from "@/components/competition/CompetitionPage";
import { getCompetition } from "@/content/site";

const c = getCompetition("logic-lagao");

export const metadata: Metadata = {
  title: `${c.name} · ${c.type}`,
  description: `${c.summary} ProCUP 2027 has UP TO PKR 500,000 in prizes, ${c.teams} teams. ProCUP 2027, 1–2 January 2027, MAJU Campus, Karachi.`,
  alternates: { canonical: "/logic-lagao" },
  openGraph: { url: "/logic-lagao", title: `${c.name} · ProCUP 2027`, description: c.summary },
};

export const revalidate = 3600;

export default function Page() {
  return <CompetitionPage c={c} />;
}
