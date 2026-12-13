import { Manrope, Instrument_Serif } from "next/font/google";

// Latin fonts (every page). The Arabic font (IBM Plex Sans Arabic) is self-hosted
// in public/fonts — declared in globals.css, preloaded only on /ar pages.
export const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic", // only used for the italic accents
  variable: "--font-instrument",
  display: "swap",
});

export const fontVariables = `${manrope.variable} ${instrument.variable}`;
