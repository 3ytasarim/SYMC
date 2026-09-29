import type { Locale } from "./config";

/**
 * Content translations are stored per row in a `translations` JSON column:
 *   { "fr": { "title": "…", "content": "<p>…</p>" }, "ru": { … } }
 * English is the base (the regular columns). Missing or empty translated
 * values fall back to English, so a half-translated row never renders blank.
 */
export type TranslationFields = Record<string, string | string[]>;
export type TranslationMap = Partial<Record<Exclude<Locale, "en">, TranslationFields>>;

function isFilled(value: unknown): value is string | string[] {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some((v) => typeof v === "string" && v.trim().length > 0);
  return false;
}

/** The raw translation object for one locale (empty object for English / invalid data). */
export function translationFor(json: unknown, locale: Locale): TranslationFields {
  if (locale === "en" || !json || typeof json !== "object" || Array.isArray(json)) return {};
  const entry = (json as Record<string, unknown>)[locale];
  return entry && typeof entry === "object" && !Array.isArray(entry) ? (entry as TranslationFields) : {};
}

/** Returns `base` with the given fields replaced by their non-empty translation. */
export function localize<T extends object, K extends keyof T & string>(base: T, json: unknown, locale: Locale, fields: readonly K[]): T {
  const tr = translationFor(json, locale);
  const out = { ...base };
  for (const field of fields) {
    const value = tr[field];
    if (isFilled(value)) {
      (out as Record<string, unknown>)[field] = Array.isArray(value) ? value.filter((v) => v.trim().length > 0) : value;
    }
  }
  return out;
}
