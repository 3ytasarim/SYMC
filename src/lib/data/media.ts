import type { Media } from "@/generated/prisma";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { localize } from "@/lib/i18n/content";
import { mediaUrl } from "@/lib/storage/paths";

export type SiteImage = {
  id: string;
  url: string; // site-relative, e.g. /media/projects/x/y.jpg
  width: number;
  height: number;
  mimeType: string;
  alt: string;
  caption: string;
};

/** Alt text and caption are given in the visitor's language (English fallback). */
export function toSiteImage(media: Media | null | undefined, fallbackAlt = "", locale: Locale = DEFAULT_LOCALE): SiteImage | null {
  if (!media) return null;
  const { alt, caption } = localize({ alt: media.alt, caption: media.caption }, media.translations, locale, ["alt", "caption"] as const);
  return {
    id: media.id,
    url: mediaUrl(media.storageKey),
    width: media.width,
    height: media.height,
    mimeType: media.mimeType,
    alt: alt || fallbackAlt,
    caption,
  };
}

export function compactImages(list: (SiteImage | null)[]): SiteImage[] {
  return list.filter((x): x is SiteImage => x !== null);
}
