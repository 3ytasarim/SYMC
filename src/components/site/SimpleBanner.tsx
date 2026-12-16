import type { SiteImage as SiteImageData } from "@/lib/data/media";
import { ChevronDown } from "lucide-react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { HeroWaves } from "./HeroWaves";
import { ParallaxLayer } from "./ParallaxLayer";
import { SiteImage } from "./SiteImage";

/**
 * Page title band as on the original symc.com.tr: one photograph with a dark
 * overlay, white waves along the top edge and the gold title centred on it
 * (67.2px bold, as the original "h1.lead"), with the small gold arrow beside it.
 * No breadcrumbs or labels. The original site's background parallax keeps the
 * photo steady while the page scrolls.
 */
export function SimpleBanner({
  locale,
  title,
  image,
  heightVw,
  position = "object-[center_60%]",
  centered = false,
  heightClass,
}: {
  locale?: Locale;
  title: string;
  image: SiteImageData | null;
  /** Fixed band height in vw (as the original page set it) instead of the photo proportions. */
  heightVw?: number;
  /** object-position class of the photo. */
  position?: string;
  /** Original Contact page: lighter overlay, lower wave and room for the card that overlaps the band's bottom. */
  centered?: boolean;
  /** Height classes replacing the default photo-proportion height. */
  heightClass?: string;
}) {
  const scrollLabel = getDictionary(locale ?? DEFAULT_LOCALE).home.heroScroll;
  return (
    <section
      className={`on-dark relative isolate flex flex-col items-center justify-center overflow-hidden bg-white text-center ${
        heightClass ?? "h-[max(20rem,var(--banner-h,43vw))]"
      }`}
      style={
        heightClass
          ? undefined
          : heightVw
            ? ({ "--banner-h": `${heightVw}vw` } as React.CSSProperties)
            : image
              ? ({ "--banner-h": `calc(100vw * ${image.height} / ${image.width})` } as React.CSSProperties)
              : undefined
      }
    >
      {/* Photo, shade and top wave move together, so the wave never tears away from the photo while scrolling. */}
      <ParallaxLayer className="-z-10 bg-deep">
        {image ? <SiteImage image={image} alt="" sizes="100vw" fill priority className={`object-cover ${position}`} /> : null}
        <div aria-hidden="true" className={`absolute inset-0 ${centered ? "bg-black/[0.21]" : "bg-black/[0.49]"}`} />
        <HeroWaves variant="crisp" className={`${centered ? "h-[118px]" : "h-[150px]"} text-white`} />
      </ParallaxLayer>
      <div
        className={`relative flex items-center justify-center gap-4 px-5 md:gap-5 ${centered ? "pt-[118px] lg:pb-[107px] lg:pt-0" : "pt-[60px] md:pt-0"}`}
       
      >
        <h1 className="text-[2.5rem] font-bold leading-none text-gold sm:text-[3.5rem] lg:text-[4.2rem]">{title}</h1>
        <a
          href="#page-content"
          aria-label={scrollLabel}
          className="flex h-[39px] w-[33px] shrink-0 items-center justify-center bg-gold text-white transition-transform hover:translate-y-0.5 motion-reduce:transition-none"
        >
          <ChevronDown aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>
      {/* Jump target of the arrow: the end of the band. */}
      <span id="page-content" aria-hidden="true" className="absolute bottom-0" />
    </section>
  );
}
