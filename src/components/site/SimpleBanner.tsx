import type { SiteImage as SiteImageData } from "@/lib/data/media";
import { ChevronDown } from "lucide-react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import type { Crumb } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "./Breadcrumbs";
import { HeroWaves } from "./HeroWaves";
import { ParallaxLayer } from "./ParallaxLayer";
import { SiteImage } from "./SiteImage";

/**
 * Plain page title band as on the original symc.com.tr: one photograph with a
 * dark overlay, white waves along the top edge (as on the homepage hero),
 * breadcrumbs, a small gold label and the title. No entrance animation.
 * The band takes the photo's own proportions so the photo is never cropped, with
 * the original site's background parallax, so it stays steady while the page scrolls.
 */
export function SimpleBanner({
  locale,
  title,
  eyebrow,
  intro,
  crumbs,
  image,
  heightVw,
  position = "object-[center_60%]",
}: {
  locale?: Locale;
  title: string;
  eyebrow?: string;
  intro?: string;
  crumbs?: Crumb[];
  image: SiteImageData | null;
  /** Fixed band height in vw (as the original page set it) instead of the photo proportions. */
  heightVw?: number;
  /** object-position class of the photo. */
  position?: string;
}) {
  return (
    // Height follows the photo's own proportions, so the whole photo shows uncropped (min 20rem for the text on phones).
    <section
      className="on-dark relative isolate -mt-2 flex h-[max(20rem,var(--banner-h,43vw))] lg:-mt-3 flex-col justify-center overflow-hidden bg-deep text-white"
      style={
        heightVw
          ? ({ "--banner-h": `${heightVw}vw` } as React.CSSProperties)
          : image
            ? ({ "--banner-h": `calc(100vw * ${image.height} / ${image.width})` } as React.CSSProperties)
            : undefined
      }
    >
      {image ? (
        <ParallaxLayer className="-z-10">
          <SiteImage image={image} alt="" sizes="100vw" fill priority className={`object-cover ${position}`} />
        </ParallaxLayer>
      ) : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/40 to-black/20" />
      <HeroWaves variant="crisp" className="h-[clamp(60px,7.9vw,150px)] text-white" />
      <div className="shell w-full pt-10 md:pt-16">
        {crumbs && crumbs.length > 1 ? (
          <div className="mb-4">
            <Breadcrumbs crumbs={crumbs} locale={locale} />
          </div>
        ) : null}
        {eyebrow ? <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">{eyebrow}</p> : null}
        {/* As on the original site: a small gold arrow right beside the title jumps to the page content. */}
        <div className="flex items-center gap-4 md:gap-5">
          <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight md:text-5xl">{title}</h1>
          <a
            href="#page-content"
            aria-label={getDictionary(locale ?? DEFAULT_LOCALE).home.heroScroll}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-gold text-ink transition-transform hover:translate-y-0.5 motion-reduce:transition-none"
          >
            <ChevronDown aria-hidden="true" className="h-5 w-5" />
          </a>
        </div>
        {intro ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">{intro}</p> : null}
      </div>
      {/* Jump target of the arrow: the end of the band (the menu no longer follows the page, so no offset is needed). */}
      <span id="page-content" aria-hidden="true" className="absolute bottom-0" />
    </section>
  );
}
