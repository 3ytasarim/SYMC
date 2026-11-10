import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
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
 * Homepage hero: one photograph, shown whole (full width, its own 3:2
 * proportion, never cropped), with the refit message on a glass panel.
 */
export function HomeHero({ image, heading, title, text, primary, secondary }: Props) {
  return (
    <section className="on-dark relative isolate bg-deep text-white" aria-labelledby="hero-title">
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: image ? `${image.width} / ${image.height}` : "3 / 2" }}>
        {image ? (
          <Image src={image.url} alt={image.alt} fill sizes="100vw" quality={80} priority fetchPriority="high" className="object-cover" />
        ) : null}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-r from-black/55 via-black/10 to-transparent lg:block" />
      </div>

      <div className="lg:absolute lg:inset-0 lg:flex lg:items-center">
        <div className="shell py-10 lg:py-0">
          <div className="animate-slide-up max-w-xl lg:rounded-3xl lg:border lg:border-white/15 lg:bg-black/30 lg:p-10 lg:shadow-2xl lg:backdrop-blur-md">
            <p className="eyebrow mb-4 inline-flex items-center gap-2 text-gold">
              <Wrench aria-hidden="true" className="h-4 w-4" />
              {heading}
            </p>
            <h1 id="hero-title" className="mb-5 text-3xl font-black leading-tight lg:text-4xl 2xl:text-5xl">
              {title}
            </h1>
            <p className="mb-8 text-base leading-relaxed text-neutral-100 2xl:text-lg">{text}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={primary.href} className="btn-solid group h-12 px-7">
                {primary.label}
                <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href={secondary.href} className="btn-light h-12 px-7 backdrop-blur">
                {secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
