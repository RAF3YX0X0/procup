import localFont from "next/font/local";

/*
 * Every font is self-hosted from assets/fonts (no requests to Google at build time or run time).
 * This keeps builds deterministic: next/font/google depends on Google's CSS response, which can vary
 * by build machine/region and has broken Vercel builds.
 *
 * Sources (all OFL, latin subsets downloaded from Google Fonts as woff2):
 *  - Jersey 15, Press Start 2P, VT323, JetBrains Mono (variable), Poppins 400/500/700
 *  - Gulzar: subset to the wordmark glyphs only (کرو / لگاؤ)
 * Anton (assets/fonts) is used only for Open Graph images (lib/og.tsx).
 *
 * Variables here are the raw families (--ff-*). The usable stacks (--font-*) are built in app/globals.css.
 */

/**
 * Jersey 15: display / pixel UI font (headings, wordmarks, numbers). Replaced Pixelify Sans, whose
 * c / e / g and digits were hard to read. It has a single weight, declared for 400–700 so bold text
 * uses the real glyphs instead of a smeared synthetic bold.
 */
export const jersey = localFont({
  src: "../assets/fonts/Jersey15-latin.woff2",
  weight: "400 700",
  variable: "--ff-pixel",
  display: "swap",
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

export const fontVars = [jersey, pressStart, vt323, jetbrains, gulzar, poppins].map((f) => f.variable).join(" ");
