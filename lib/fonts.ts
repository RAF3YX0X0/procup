import { Pixelify_Sans, Press_Start_2P, VT323, JetBrains_Mono, Noto_Nastaliq_Urdu, Poppins } from "next/font/google";
import localFont from "next/font/local";

/*
 * All fonts are self-hosted at build time by next/font (no runtime requests to Google).
 * Poppins is the same family as assets/fonts/Poppins-*.ttf, served as subsetted woff2 for speed.
 * Anton (assets/fonts) is used only for Open Graph images (lib/og.tsx).
 * Gulzar is a local subset (see below).
 *
 * Variables here are the raw families (--ff-*). The usable stacks (--font-*) are built in app/globals.css.
 */

/**
 * Numbers: Pixelify Sans digits are hard to read (5 looks like S, 2 like 8), so digits 0–9 come from
 * Jersey 15 (OFL, 4 KB digits-only subset) via unicode-range. It sits first in the pixel stack, so every
 * number in Pixelify text automatically uses it; letters stay Pixelify.
 */
export const digits = localFont({
  src: "../assets/fonts/Jersey15-digits.woff2",
  variable: "--ff-digits",
  display: "swap",
  weight: "400 700",
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+0030-0039" },
    { prop: "size-adjust", value: "118%" },
  ],
});

export const pixelify = Pixelify_Sans({ subsets: ["latin"], weight: ["500", "700"], variable: "--ff-pixelify", display: "swap" });
export const pressStart = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--ff-press", display: "swap", preload: false });
export const vt323 = VT323({ subsets: ["latin"], weight: "400", variable: "--ff-vt", display: "swap", preload: false });
export const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--ff-mono", display: "swap", preload: false });
/**
 * Gulzar, subset to just the wordmark glyphs (کرو / لگاؤ): 14 KB instead of 190 KB.
 * Fetched from Google Fonts with the `text=` parameter (OFL). Any other Urdu text falls back to
 * Noto Nastaliq Urdu below, which only downloads if such text appears.
 */
export const gulzar = localFont({ src: "../assets/fonts/Gulzar-wordmark-subset.woff2", variable: "--ff-urdu", display: "swap" });
export const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--ff-urdu-alt", display: "swap", preload: false });
export const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--ff-body", display: "swap" });

export const fontVars = [digits, pixelify, pressStart, vt323, jetbrains, gulzar, nastaliq, poppins].map((f) => f.variable).join(" ");
