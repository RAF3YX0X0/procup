import localFont from "next/font/local";

/*
 * Every font is self-hosted from assets/fonts (no requests to Google at build time or run time).
 * This keeps builds deterministic: next/font/google depends on Google's CSS response, which can vary
 * by build machine/region and has broken Vercel builds.
 *
 * Sources (all OFL, latin subsets downloaded from Google Fonts as woff2):
 *  - Pixelify Sans (variable 400–700), Press Start 2P, VT323, JetBrains Mono (variable), Poppins 400/500/700
 *  - Gulzar: subset to the wordmark glyphs only (کرو / لگاؤ)
 *  - Jersey 15: digits 0–9 only, used for numbers in pixel text
 * Anton (assets/fonts) is used only for Open Graph images (lib/og.tsx).
 *
 * Variables here are the raw families (--ff-*). The usable stacks (--font-*) are built in app/globals.css.
 */

/** Pixelify Sans: display / pixel UI font. Variable font covering 500 and 700. */
export const pixelify = localFont({
  src: "../assets/fonts/PixelifySans-Variable-latin.woff2",
  weight: "400 700",
  variable: "--ff-pixelify",
  display: "swap",
});

/**
 * Numbers: Pixelify Sans digits are hard to read (5 looks like S, 2 like 8), so digits 0–9 come from
 * Jersey 15 (4 KB digits-only subset) via unicode-range. It sits first in the pixel stack, so every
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

export const pressStart = localFont({
  src: "../assets/fonts/PressStart2P-400-latin.woff2",
  weight: "400",
  variable: "--ff-press",
  display: "swap",
  preload: false,
});

export const vt323 = localFont({
  src: "../assets/fonts/VT323-400-latin.woff2",
  weight: "400",
  variable: "--ff-vt",
  display: "swap",
  preload: false,
});

export const jetbrains = localFont({
  src: "../assets/fonts/JetBrainsMono-Variable-latin.woff2",
  weight: "400 700",
  variable: "--ff-mono",
  display: "swap",
  preload: false,
});

/** Gulzar, subset to just the wordmark glyphs: 14 KB instead of 190 KB. */
export const gulzar = localFont({
  src: "../assets/fonts/Gulzar-wordmark-subset.woff2",
  variable: "--ff-urdu",
  display: "swap",
});

/** Poppins: body copy. */
export const poppins = localFont({
  src: [
    { path: "../assets/fonts/Poppins-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/Poppins-500-latin.woff2", weight: "500", style: "normal" },
    { path: "../assets/fonts/Poppins-700-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--ff-body",
  display: "swap",
});

export const fontVars = [digits, pixelify, pressStart, vt323, jetbrains, gulzar, poppins].map((f) => f.variable).join(" ");
