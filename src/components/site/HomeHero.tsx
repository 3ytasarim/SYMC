import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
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
  secondary: { href: string; label: string };
  scrollLabel: string;
  scrollTo: string;
};

/** Words written in capitals in the motto ("ABOUT", "VRAIMENT") are set in gold. */
function Motto({ text }: { text: string }) {
  return text.split(/(\s+)/).map((part, i) =>
    /^\p{Lu}{2,}[.!]?$/u.test(part) ? (
      <span key={i} className="text-gold">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Homepage hero, as plain as the original symc.com.tr banner: one photograph,
 * the company name line, the motto as the only large statement and a contact
 * button. Layered waves drift along the top edge and light dots float over
 * the photo, as on the original site.
 */
export function HomeHero({ image, h1, motto, primary, secondary, scrollLabel, scrollTo }: Props) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-deep text-white" aria-labelledby="hero-title">
      {/* Desktop: photo + projects ticker below fit the first screen (top bar, slim menu and ticker ≈ 13rem). */}
      <div className="relative aspect-[2/1] w-full overflow-hidden min-[1340px]:aspect-auto min-[1340px]:h-[min(50vw,calc(100svh-13rem))] min-[1340px]:min-h-[34rem]">
        {image ? (
          // The photo stays steady while the page scrolls (as on the original site) instead of sliding away.
          <ParallaxLayer>
            <Image src={image.url} alt={image.alt} fill sizes="100vw" quality={80} priority fetchPriority="high" className="hero-photo object-cover object-bottom" />
          </ParallaxLayer>
        ) : null}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(0_0_0/0.62),rgb(0_0_0/0.25)_45%,transparent_70%)] lg:block" />
        <HeroBokeh />
        <HeroWaves className="h-[clamp(36px,5.5vw,104px)] text-white" />
        {/* Desktop: the logo sits in the photo at the left edge, on a light see-through panel
            (the menu bar above carries only the links). */}
        <div className="absolute left-6 top-[clamp(3.5rem,5vw,6rem)] z-10 hidden rounded-2xl bg-white/45 px-4 py-3 ring-1 ring-white/40 backdrop-blur-md min-[1340px]:block 2xl:left-10">
          <Image src="/brand/symc-logo.png" alt="" width={1200} height={1075} priority sizes="140px" className="h-20 w-auto 2xl:h-24" />
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />

        <a
          href={scrollTo}
          aria-label={scrollLabel}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-white/80 transition-colors hover:text-gold lg:flex"
        >
          {scrollLabel}
          <span className="flex h-10 w-6 justify-center rounded-full border border-white/50 pt-2">
            <span className="hero-scroll-dot h-2 w-1 rounded-full bg-gold" />
          </span>
        </a>
      </div>

      <div className="lg:absolute lg:inset-0 lg:flex lg:items-center">
        <div className="shell w-full pb-12 pt-8 lg:pb-0 lg:pt-[4vw] min-[1340px]:!max-w-none min-[1340px]:!px-6 min-[1340px]:pt-[7rem] 2xl:!px-10">
          <div className="max-w-3xl">
            <h1 id="hero-title" className="hero-in mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-gold sm:text-sm">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {h1}
            </h1>
            <p
              className="hero-in text-3xl font-black uppercase leading-[1.1] tracking-tight sm:text-4xl xl:text-5xl lg:[text-shadow:0_2px_24px_rgb(0_0_0/0.45)]"
              style={{ animationDelay: "0.12s" }}
            >
              <Motto text={motto} />
            </p>
            <div className="hero-in mt-10 flex flex-wrap items-center gap-4" style={{ animationDelay: "0.24s" }}>
              <Link href={primary.href} className="btn-solid btn-shine group h-12 px-8">
                {primary.label}
                <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href={secondary.href}
                className="group inline-flex h-12 items-center gap-2 rounded-full border border-white/40 px-6 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
              >
                {secondary.label}
                <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
