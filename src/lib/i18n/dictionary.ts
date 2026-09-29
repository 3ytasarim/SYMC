import type { Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";
import { ru } from "./dictionaries/ru";

const dictionaries: Record<Locale, Dictionary> = { en, fr, ru };

/** UI strings for a locale. Plain objects — safe in server and client components. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };

/** Replaces {name} placeholders: fill("{count} projects", { count: 3 }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
