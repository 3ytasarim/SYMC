import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SiteImage } from "@/lib/data/media";

type Props = {
  image: SiteImage | null;
  heading: string;
  title: string;
  text: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
};

/**
 * Homepage hero: one photograph, full width. The frame is 2:1 and anchored to
 * the bottom, so only empty sky is trimmed — the whole yacht (mast to
 * waterline) stays in view. The refit message sits straight on the photo
 * (no box), words rising in one after another.
 */
export function HomeHero({ image, heading, title, text, primary, secondary }: Props) {
  const words = title.split(" ");
  return (
    <section className="on-dark relative isolate bg-deep text-white" aria-labelledby="hero-title">
      <div className="relative aspect-[2/1] w-full overflow-hidden">
        {image ? (
          <Image src={image.url} alt={image.alt} fill sizes="100vw" quality={80} priority fetchPriority="high" className="object-cover object-bottom" />
        ) : null}
        {/* readable top-left corner, photo untouched elsewhere */}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-[radial-gradient(ellipse_at_top_left,rgb(0_0_0/0.65),transparent_60%)] lg:block" />
      </div>

      <div className="lg:absolute lg:inset-x-0 lg:top-0">
        <div className="shell pb-12 pt-8 lg:pb-0 lg:pt-[6vw]">
          <div className="max-w-2xl">
            <p className="animate-slide-up mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-gold">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {heading}
            </p>
            <h1 id="hero-title" className="mb-6 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl xl:text-7xl">
              {words.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                  <span className="animate-slide-up inline-block" style={{ animationDelay: `${120 + i * 110}ms` }}>
                    {w}
                    {i < words.length - 1 ? " " : ""}
                  </span>
                </span>
              ))}
            </h1>
            <p className="animate-slide-up-delay mb-9 max-w-xl text-base leading-relaxed text-neutral-200 lg:text-lg lg:[text-shadow:0_1px_12px_rgb(0_0_0/0.6)]">
              {text}
            </p>
            <div className="animate-slide-up-delay-2 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={primary.href} className="btn-solid group h-12 px-8">
                {primary.label}
                <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href={secondary.href} className="group inline-flex min-h-12 items-center gap-2 text-sm font-bold text-white">
                <span className="border-b border-white/40 pb-0.5 transition-colors group-hover:border-gold group-hover:text-gold">{secondary.label}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:text-gold" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
