import type { SiteImage as SiteImageData } from "@/lib/data/media";
import type { Locale } from "@/lib/i18n/config";
import type { Crumb } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "./Breadcrumbs";
import { HeroWaves } from "./HeroWaves";
import { ParallaxLayer } from "./ParallaxLayer";
import { SiteImage } from "./SiteImage";

/**
 * Plain page title band as on the original symc.com.tr: one photograph with a
 * dark overlay, white waves along the top edge (as on the homepage hero),
 * breadcrumbs, a small gold label and the title. No entrance animation.
 * Same proportions as the original banners (43% of the width on desktop) and
 * the same background parallax, so the photo stays steady while the page scrolls.
 */
export function SimpleBanner({
  locale,
  title,
  eyebrow,
  intro,
  crumbs,
  image,
}: {
  locale?: Locale;
  title: string;
  eyebrow?: string;
  intro?: string;
  crumbs?: Crumb[];
  image: SiteImageData | null;
}) {
  return (
    <section className="on-dark relative isolate flex h-[max(20rem,min(43vw,44rem))] flex-col justify-center overflow-hidden bg-deep text-white">
      {image ? (
        <ParallaxLayer className="-z-10">
          <SiteImage image={image} alt="" sizes="100vw" fill priority className="object-cover object-[center_60%]" />
        </ParallaxLayer>
      ) : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/40 to-black/20" />
      <HeroWaves className="h-[clamp(28px,4vw,72px)] text-white" />
      <div className="shell w-full pt-10 md:pt-16">
        {crumbs && crumbs.length > 1 ? (
          <div className="mb-4">
            <Breadcrumbs crumbs={crumbs} locale={locale} />
          </div>
        ) : null}
        {eyebrow ? <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">{eyebrow}</p> : null}
        <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight md:text-5xl">{title}</h1>
        {intro ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">{intro}</p> : null}
      </div>
    </section>
  );
}
