import type { SiteImage as SiteImageData } from "@/lib/data/media";
import type { Locale } from "@/lib/i18n/config";
import type { Crumb } from "@/lib/seo/json-ld";
import { Breadcrumbs } from "./Breadcrumbs";
import { HeroWaves } from "./HeroWaves";
import { SiteImage } from "./SiteImage";

/**
 * Plain page title band as on the original symc.com.tr: one photograph with a
 * dark overlay, white waves along the top edge (as on the homepage hero),
 * breadcrumbs, a small gold label and the title. No entrance animation.
 * A calm, fixed-height band (not the photo's full height) so the page content starts early.
 */
export function SimpleBanner({
  locale,
  title,
  eyebrow,
  crumbs,
  image,
}: {
  locale?: Locale;
  title: string;
  eyebrow?: string;
  crumbs?: Crumb[];
  image: SiteImageData | null;
}) {
  return (
    <section className="on-dark relative isolate flex h-[clamp(17rem,26vw,26rem)] flex-col justify-center overflow-hidden bg-deep text-white">
      {image ? <SiteImage image={image} alt="" sizes="100vw" fill priority className="-z-10 object-cover object-[center_55%]" /> : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/40 to-black/20" />
      <HeroWaves className="h-[clamp(24px,3vw,56px)] text-white" />
      <div className="shell w-full pt-10 md:pt-14">
        {crumbs && crumbs.length > 1 ? (
          <div className="mb-4">
            <Breadcrumbs crumbs={crumbs} locale={locale} />
          </div>
        ) : null}
        {eyebrow ? <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">{eyebrow}</p> : null}
        <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight md:text-5xl">{title}</h1>
      </div>
    </section>
  );
}
