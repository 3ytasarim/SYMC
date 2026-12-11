import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { SiteImage } from "@/lib/data/media";
import { HeroBokeh } from "./HeroBokeh";
import { HeroWaves } from "./HeroWaves";
import { ParallaxLayer } from "./ParallaxLayer";

type Props = {
  image: SiteImage | null;
  /** Page headline (keywords), set as a small gold line above the motto. */
  h1: string;
  /** Company motto, the large statement ("There is someone who cares ABOUT your yacht."). */
  motto: string;
  primary: { href: string; label: string };
  scrollLabel: string;
  scrollTo: string;
};

/**
 * Homepage hero, as plain as the original symc.com.tr banner: one photograph,
 * the company name line, the motto as the only large statement and a contact
 * button. Layered waves drift along the top edge and light dots float over
 * the photo, as on the original site.
 */
export function HomeHero({ image, h1, motto, primary, scrollLabel, scrollTo }: Props) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-deep text-white min-[1340px]:-mt-6" aria-labelledby="hero-title">
      {/* Desktop: the photo fills the first screen below the top bar and the menu row (≈ 12rem); the section slides 1.5rem under the menu so the white top wave meets it, as on the original. */}
      <div className="relative aspect-[2/1] w-full overflow-hidden min-[1340px]:aspect-auto min-[1340px]:h-[min(56vw,calc(100svh-10.5rem))] min-[1340px]:min-h-[34rem]">
        {image ? (
          // The photo stays steady while the page scrolls (as on the original site) instead of sliding away.
          <ParallaxLayer>
            <Image src={image.url} alt={image.alt} fill sizes="100vw" quality={80} priority fetchPriority="high" className="hero-photo object-cover object-[center_62%]" />
          </ParallaxLayer>
        ) : null}
        <HeroBokeh />
        <HeroWaves className="h-[clamp(44px,7vw,130px)] text-white" />

      </div>

      {/* As on symc.com.tr: the plain photo (no dimming), "SYMC", the motto in black capitals,
          a gold Contact button and a gold arrow down to the services. */}
      <div className="lg:absolute lg:inset-0 lg:flex lg:items-center">
        <div className="shell w-full pb-12 pt-8 lg:pb-0 lg:pt-[4vw] xl:max-w-[1400px] 2xl:max-w-[1600px]">
          <div className="max-w-xl lg:text-black">
            <h1 id="hero-title" className="hero-in text-[1.65rem] font-bold leading-tight">
              SYMC<span className="sr-only"> – {h1}</span>
            </h1>
            <p className="hero-in mt-5 max-w-[30rem] text-[1.4rem] font-bold uppercase leading-[1.15] xl:text-[1.65rem]" style={{ animationDelay: "0.12s" }}>
              {motto}
            </p>
            <div className="hero-in mt-6 flex items-center gap-3" style={{ animationDelay: "0.24s" }}>
              <Link
                href={primary.href}
                className="inline-flex h-10 items-center bg-gold px-4 text-sm font-bold uppercase text-ink shadow-sm transition-colors hover:bg-gold-dark"
              >
                {primary.label}
              </Link>
              <a
                href={scrollTo}
                aria-label={scrollLabel}
                className="inline-flex h-10 w-10 items-center justify-center bg-gold text-ink shadow-sm transition-transform hover:translate-y-0.5 motion-reduce:transition-none"
              >
                <ChevronDown aria-hidden="true" className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
