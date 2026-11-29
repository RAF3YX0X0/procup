import tokens from "@/assets/brand/brand-tokens.json";
import type { WorldId } from "@/content/site";

type TokenKey = "site_obsidian_procup" | "build_karo" | "logic_lagao" | "finovate" | "gg_night";
type StripKey = keyof typeof tokens.ground_strips;

export interface WorldDef {
  id: WorldId;
  label: string;
  short: string;
  tokens: (typeof tokens)[TokenKey];
  strip: string;
  /** Loader line shown when you enter this world. */
  enter: string;
  /** Glow colour used for particles/portal. */
  glow: string;
}

const t = (k: TokenKey) => tokens[k];
const s = (k: StripKey) => tokens.ground_strips[k];

export const worlds: Record<WorldId, WorldDef> = {
  obsidian: { id: "obsidian", label: "Obsidian world", short: "OBSIDIAN", tokens: t("site_obsidian_procup"), strip: s("procup"), enter: "Igniting the portal", glow: "#9B5CFF" },
  builder: { id: "builder", label: "Obsidian builder zone", short: "BUILDER ZONE", tokens: t("build_karo"), strip: s("build_karo"), enter: "Placing blocks", glow: "#2ED47A" },
  netherite: { id: "netherite", label: "Netherite world", short: "NETHERITE", tokens: t("logic_lagao"), strip: s("logic_lagao"), enter: "Compiling the arena", glow: "#FF7A1A" },
  overworld: { id: "overworld", label: "Overworld", short: "OVERWORLD", tokens: t("finovate"), strip: s("finovate"), enter: "Opening the market", glow: "#F7C948" },
  ggnight: { id: "ggnight", label: "GG Night world", short: "GG NIGHT", tokens: t("gg_night"), strip: s("gg_night"), enter: "Dimming the lights", glow: "#B983FF" },
};

export const pressureBar = ["#FFC233", "#FFB02E", "#FF9A26", "#FF8320", "#FF6B1A", "#F45120", "#E8382B"];

export function worldForPath(pathname: string): WorldId {
  if (pathname.startsWith("/build-karo")) return "builder";
  if (pathname.startsWith("/logic-lagao")) return "netherite";
  if (pathname.startsWith("/finovate")) return "overworld";
  if (pathname.startsWith("/gg-night")) return "ggnight";
  return "obsidian";
}

/** CSS custom properties for every world, generated from brand-tokens.json. */
export function worldCss(): string {
  return Object.values(worlds)
    .map((w) => {
      const k = w.tokens;
      return `[data-world="${w.id}"]{--w-bg:${k.bg};--w-panel:${k.panel};--w-rule:${k.rule};--w-text:${k.text};--w-muted:${k.muted};--w-acc:${k.acc};--w-acc2:${k.acc2};--w-strip:${w.strip};--w-glow:${w.glow};}`;
    })
    .join("\n");
}
