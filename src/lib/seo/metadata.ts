import "server-only";
import type { Metadata } from "next";
import type { SiteImage } from "@/lib/data/media";
import { getSiteSettings } from "@/lib/data/settings";
import { truncate } from "@/lib/content/sanitize";
import { DEFAULT_LOCALE, LOCALE_META, LOCALES, localizePath, type Locale } from "@/lib/i18n/config";
import { absoluteUrl, canonicalPath, SITE_NAME } from "./site";
import { resolveDefaultShareImage } from "./images";

/** Robots directives for public, indexable pages. */
export const INDEX_ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  "max-image-preview": "large",
  "max-snippet": -1,
  "max-video-preview": -1,
};

/** Private / internal / thin pages. */
export const NOINDEX_ROBOTS: Metadata["robots"] = { index: false, follow: false, nocache: true };

export type PageSeo = {
  /** Page-specific title. Branded with " – SYMC YACHT" unless absoluteTitle is set. */
  title: string;
  absoluteTitle?: boolean;
  description: string;
  /** Unprefixed (English) app path of the page; localised for the canonical and hreflang alternates. */
  path: string;
  /** Language of this rendering (defaults to English). */
  locale?: Locale;
  /** Primary image of the page — used for og:image/twitter:image (same image as the visible hero). */
  image?: SiteImage | null;
  type?: "website" | "article";
  index?: boolean;
  /** Absolute canonical override (blog syndication only). */
  canonicalOverride?: string | null;
  publishedTime?: Date | null;
  modifiedTime?: Date | null;
  authors?: string[];
  section?: string | null;
};

export function brandedTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} – ${SITE_NAME}`;
}

function ogImage(image: SiteImage) {
  return {
    url: absoluteUrl(image.url),
    width: image.width,
    height: image.height,
    type: image.mimeType,
    alt: image.alt,
  };
}

export async function buildMetadata(seo: PageSeo): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = seo.absoluteTitle ? seo.title : brandedTitle(seo.title);
  const description = truncate(seo.description.replace(/\s+/g, " ").trim(), 160);
  const locale = seo.locale ?? DEFAULT_LOCALE;
  const localeUrl = (l: Locale) => absoluteUrl(canonicalPath(localizePath(l, seo.path)));
  const canonical = seo.canonicalOverride || localeUrl(locale);
  // Every page exists in all three languages (untranslated content falls back to English).
  const languages = Object.fromEntries([...LOCALES.map((l) => [l, localeUrl(l)]), ["x-default", localeUrl(DEFAULT_LOCALE)]]);
  const image = seo.image ?? (await resolveDefaultShareImage(settings));
  const images = image ? [ogImage(image)] : undefined;
  const indexable = seo.index !== false;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages: seo.canonicalOverride ? undefined : languages },
    robots: indexable ? INDEX_ROBOTS : NOINDEX_ROBOTS,
    openGraph: {
      type: seo.type ?? "website",
      url: canonical,
      siteName: SITE_NAME,
      locale: LOCALE_META[locale].og,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_META[l].og),
      title,
      description,
      images,
      ...(seo.type === "article"
        ? {
            publishedTime: seo.publishedTime?.toISOString(),
            modifiedTime: seo.modifiedTime?.toISOString(),
            authors: seo.authors,
            section: seo.section ?? undefined,
          }
        : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images: images?.map((i) => ({ url: i.url, alt: i.alt, width: i.width, height: i.height })),
    },
  };
}
