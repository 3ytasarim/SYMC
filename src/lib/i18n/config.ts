/**
 * Locale configuration. Edge-safe (used by the middleware) and client-safe.
 *
 * English is the default and stays at the site root so every legacy
 * symc.com.tr URL keeps working 1:1; French and Russian live under /fr/ and /ru/.
 */
export const LOCALES = ["en", "fr", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
/** Locales whose content is stored as translations of the English base fields. */
export const TRANSLATED_LOCALES = ["fr", "ru"] as const;
export type TranslatedLocale = (typeof TRANSLATED_LOCALES)[number];

export const LOCALE_META: Record<Locale, { label: string; short: string; og: string; dateLocale: string }> = {
  en: { label: "English", short: "EN", og: "en_US", dateLocale: "en-GB" },
  fr: { label: "Français", short: "FR", og: "fr_FR", dateLocale: "fr-FR" },
  ru: { label: "Русский", short: "RU", og: "ru_RU", dateLocale: "ru-RU" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** "/about/" → "/about/" (en), "/fr/about/" (fr). Absolute URLs and anchors are returned unchanged. */
export function localizePath(locale: Locale, path: string): string {
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === DEFAULT_LOCALE ? clean : `/${locale}${clean}`;
}

/** Splits "/fr/about/" into { locale: "fr", path: "/about/" }; unprefixed paths are English. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const match = /^\/(fr|ru)(\/.*)?$/.exec(pathname);
  if (match) return { locale: match[1] as Locale, path: match[2] || "/" };
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}
