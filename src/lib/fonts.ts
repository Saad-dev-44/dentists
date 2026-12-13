import { Manrope, Instrument_Serif, IBM_Plex_Sans_Arabic } from "next/font/google";

// Only the fonts every page needs are preloaded. The Arabic font has an Arabic
// unicode-range, so browsers download it only when Arabic text is on screen.
export const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic", // only used for the italic accents
  variable: "--font-instrument",
  display: "swap",
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export const fontVariables = `${manrope.variable} ${instrument.variable} ${plexArabic.variable}`;
