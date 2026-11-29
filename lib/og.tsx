import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import tokens from "@/assets/brand/brand-tokens.json";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type Theme = keyof Omit<typeof tokens, "ground_strips" | "fonts">;

const pressure = ["#FFC233", "#FFB02E", "#FF9A26", "#FF8320", "#FF6B1A", "#F45120", "#E8382B"];

async function svgDataUri(file: string) {
  const svg = await readFile(path.join(process.cwd(), "public", "brand", file), "utf8");
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * Open Graph card built from the brand marks (unaltered SVGs) and real text.
 * `credit: false` drops the Tekno Fest credit line (GG Night).
 */
export async function ogImage({
  theme,
  mark,
  eyebrow,
  title,
  titleAccent,
  subtitle,
  prize,
  credit = true,
  tight = false,
  year,
}: {
  theme: Theme;
  mark: string;
  eyebrow: string;
  title: string;
  titleAccent?: string;
  subtitle: string;
  prize?: string;
  credit?: boolean;
  /** No gap between title and accent (for "Pro" + "CUP"). */
  tight?: boolean;
  /** Optional trailing word in the gold accent colour. */
  year?: string;
}) {
  const t = tokens[theme];
  const [anton, markUri] = await Promise.all([readFile(path.join(process.cwd(), "assets", "fonts", "Anton-Regular.ttf")), svgDataUri(mark)]);
  const isTall = mark.includes("build-karo");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: t.bg, color: t.text, fontFamily: "Anton", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: `radial-gradient(ellipse 60% 70% at 78% 45%, ${t.acc}55, transparent 70%)` }} />
        <div style={{ display: "flex", height: 14, width: "100%" }}>
          {pressure.map((c) => (
            <div key={c} style={{ flex: 1, background: c, display: "flex" }} />
          ))}
        </div>
        <div style={{ display: "flex", flex: 1, padding: "56px 72px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
            <div style={{ fontSize: 30, letterSpacing: 6, color: t.acc2, textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ display: "flex", fontSize: 128, lineHeight: 1, marginTop: 12 }}>
              <span>{title}</span>
              {titleAccent ? <span style={{ color: t.acc, marginLeft: tight ? 0 : 20 }}>{titleAccent}</span> : null}
              {year ? <span style={{ color: t.acc2, marginLeft: 24 }}>{year}</span> : null}
            </div>
            <div style={{ fontSize: 38, marginTop: 18, color: t.muted, fontFamily: "Anton", letterSpacing: 1 }}>{subtitle}</div>
            {prize ? (
              <div style={{ display: "flex", alignItems: "baseline", marginTop: 26, color: t.acc2 }}>
                <span style={{ fontSize: 28, marginRight: 12 }}>UP TO</span>
                <span style={{ fontSize: 64 }}>PKR {prize}</span>
              </div>
            ) : null}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={markUri} width={isTall ? 300 : 320} height={isTall ? 356 : 320} alt="" style={{ imageRendering: "pixelated" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 72px 40px", fontSize: 28, color: t.muted }}>
          <span>{credit ? "MAJU CodeCraft × Tekno Fest present ProCUP 2027" : "MAJU CodeCraft · ProCUP 2027"}</span>
          <span>1–2 JAN 2027 · MAJU CAMPUS, KARACHI</span>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Anton", data: anton, style: "normal", weight: 400 }] },
  );
}
