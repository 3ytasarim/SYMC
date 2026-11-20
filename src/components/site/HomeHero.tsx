import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { SiteImage } from "@/lib/data/media";
import { HeroBokeh } from "./HeroBokeh";
import { HeroWaves } from "./HeroWaves";
import { RotatingWord } from "./RotatingWord";

type Props = {
  image: SiteImage | null;
  heading: string;
  /** Static first line ("Superyacht") above the rotating word. */
  line: string;
  /** Rotating words, refit first. */
  words: string[];
  /** Full headline for screen readers and search engines. */
  h1: string;
  /** Company motto, shown right under the headline ("There is someone who cares ABOUT your yacht."). */
  motto: string;
  text: string;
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
 * Homepage hero: one photograph, full width, 2:1 frame anchored to the bottom
 * (only empty sky is trimmed; the whole yacht stays in view). Copy sits on the
 * photo: gold rotating word, staggered entrance, shine button and a scroll
 * cue. Layered waves drift along the top edge, as on the original site.
 */
export function HomeHero({ image, heading, line, words, h1, motto, text, primary, secondary, scrollLabel, scrollTo }: Props) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-deep text-white" aria-labelledby="hero-title">
      <div className="relative aspect-[2/1] w-full overflow-hidden">
        {image ? (
          <Image src={image.url} alt={image.alt} fill sizes="100vw" quality={80} priority fetchPriority="high" className="hero-photo object-cover object-bottom" />
        ) : null}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-[radial-gradient(ellipse_at_top_left,rgb(0_0_0/0.7),transparent_62%)] lg:block" />
        <HeroBokeh />
        <HeroWaves className="h-[clamp(36px,5.5vw,104px)] text-white" />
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

      <div className="lg:absolute lg:inset-x-0 lg:top-0">
        <div className="shell pb-12 pt-8 lg:pb-0 lg:pt-[6.5vw]">
          <div className="max-w-2xl">
            <p className="hero-in mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-gold">
              <span aria-hidden="true" className="hero-line h-px w-10 bg-gold" />
              {heading}
            </p>
            <h1 id="hero-title" className="mb-6 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl xl:text-7xl">
              <span className="sr-only">{h1}</span>
              <span aria-hidden="true" className="hero-in block" style={{ animationDelay: "0.1s" }}>
                {line}
              </span>
              <span className="hero-in block" style={{ animationDelay: "0.22s" }}>
                <RotatingWord words={words} wordClassName="text-shimmer-gold" />
              </span>
            </h1>
            <p
              className="hero-in mb-6 border-l-2 border-gold pl-4 text-xl font-bold leading-snug text-white sm:text-2xl xl:text-[1.75rem] lg:[text-shadow:0_2px_16px_rgb(0_0_0/0.55)]"
              style={{ animationDelay: "0.32s" }}
            >
              <Motto text={motto} />
            </p>
            <p
              className="hero-in mb-9 max-w-xl text-base leading-relaxed text-neutral-200 lg:text-lg lg:[text-shadow:0_1px_12px_rgb(0_0_0/0.6)]"
              style={{ animationDelay: "0.42s" }}
            >
              {text}
            </p>
            <div className="hero-in flex flex-wrap items-center gap-4" style={{ animationDelay: "0.5s" }}>
              <Link href={primary.href} className="btn-solid btn-shine group h-12 px-8">
                {primary.label}
                <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href={secondary.href}
                className="group inline-flex h-12 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-gold hover:text-gold"
              >
                {secondary.label}
                <ChevronDown aria-hidden="true" className="h-4 w-4 -rotate-90 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
