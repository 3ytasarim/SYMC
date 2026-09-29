import { Carlito, Lato } from "next/font/google";

// Lato — the typeface of the original symc.com.tr site (Latin only).
export const lato = Lato({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700", "900"],
  display: "swap",
  variable: "--font-lato",
});

// Carlito is a metric-compatible Lato derivative with Cyrillic glyphs. The
// font stack lists it after Lato, and next/font only ships its Cyrillic subset,
// so it is downloaded solely when Russian text is on the page.
export const carlito = Carlito({
  subsets: ["cyrillic"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-cyrillic",
});
