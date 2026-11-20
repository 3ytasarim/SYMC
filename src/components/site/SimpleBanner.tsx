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
    <section className="on-dark relative isolate overflow-hidden bg-deep text-white">
      {image ? <SiteImage image={image} alt="" sizes="100vw" fill priority className="-z-10 object-cover object-[center_65%]" /> : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/40 to-black/20" />
      <HeroWaves className="h-[clamp(28px,4vw,72px)] text-white" />
      <div className="shell pb-16 pt-20 md:pb-24 md:pt-32">
        {crumbs && crumbs.length > 1 ? (
          <div className="mb-6">
            <Breadcrumbs crumbs={crumbs} locale={locale} />
          </div>
        ) : null}
        {eyebrow ? <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-gold">{eyebrow}</p> : null}
        <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight md:text-5xl">{title}</h1>
      </div>
    </section>
  );
}
