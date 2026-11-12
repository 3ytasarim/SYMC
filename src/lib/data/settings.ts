import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { localize } from "@/lib/i18n/content";
import { toSiteImage, type SiteImage } from "./media";

export type SiteSettings = {
  companyName: string;
  alternateName: string;
  tagline: string;
  description: string;
  foundingYear: number | null;
  logo: SiteImage | null;
  logoLight: SiteImage | null;
  logoDark: SiteImage | null;
  homeHeroImage: SiteImage | null;
  defaultOgImage: SiteImage | null;
  phone: string;
  email: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  openingHours: string;
  openingHoursSpec: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  whatsappUrl: string;
  footerText: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  updatedAt: Date;
};

/** Settings text fields that have FR/RU translations. */
export const SETTINGS_TRANSLATABLE = ["tagline", "description", "footerText", "openingHours", "defaultSeoTitle", "defaultSeoDescription"] as const;

export const getSiteSettings = cache(async (locale: Locale = DEFAULT_LOCALE): Promise<SiteSettings> => {
  const row = await prisma.siteSetting.findUnique({
    where: { id: "site" },
    include: { logo: true, logoLight: true, logoDark: true, homeHeroImage: true, defaultOgImage: true },
  });
  if (!row) {
    // Minimal safe fallback before the first seed — never invents contact data.
    return {
      companyName: "SYMC", alternateName: "", tagline: "", description: "", foundingYear: null,
      logo: null, logoLight: null, logoDark: null, homeHeroImage: null, defaultOgImage: null,
      phone: "", email: "", streetAddress: "", addressLocality: "", addressRegion: "", postalCode: "",
      addressCountry: "", openingHours: "", openingHoursSpec: "", googleMapsUrl: "", googleMapsEmbedUrl: "",
      instagramUrl: "", linkedinUrl: "", youtubeUrl: "", whatsappUrl: "", footerText: "",
      defaultSeoTitle: "", defaultSeoDescription: "", updatedAt: new Date(0),
    };
  }
  const { translations, ...s } = localize(row, row.translations, locale, SETTINGS_TRANSLATABLE);
  void translations;
  return {
    ...s,
    logo: toSiteImage(s.logo, s.companyName, locale),
    logoLight: toSiteImage(s.logoLight, s.companyName, locale),
    logoDark: toSiteImage(s.logoDark, s.companyName, locale),
    homeHeroImage: toSiteImage(s.homeHeroImage, "", locale),
    defaultOgImage: toSiteImage(s.defaultOgImage, "", locale),
  };
});

export function formatAddress(s: Pick<SiteSettings, "streetAddress" | "addressLocality" | "addressRegion" | "postalCode">): string {
  const cityLine = [s.postalCode, [s.addressLocality, s.addressRegion].filter(Boolean).join("/")].filter(Boolean).join(" ");
  return [s.streetAddress, cityLine].filter(Boolean).join(", ");
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
