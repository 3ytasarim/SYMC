"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { SiteImage } from "@/lib/data/media";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionary";

/** Fixed (deterministic) particle layout, so server and client render the same. */
const PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const r = (n: number) => ((Math.sin((i + 1) * n) + 1) / 2);
  // rounded so the server and browser print identical style strings
  const q = (v: number) => Math.round(v * 10) / 10;
  return { x: q(r(12.9898) * 100), y: q(15 + r(78.233) * 80), s: 4 + Math.round(r(37.719) * 14), d: q(7 + r(4.1) * 8), delay: q(-r(9.7) * 12), dx: Math.round((r(3.3) - 0.5) * 60), o: q(0.35 + r(5.5) * 0.55) };
});

export type Slide = {
  title: string;
  subtitle: string;
  image: SiteImage | null;
  href: string;
  cta: string;
};

/**
 * Homepage hero slider (Norm Yacht pattern). The first slide is server-rendered
 * with a high-priority image (LCP); the heading stays stable across slides.
 */
export function HeroSlider({ slides, heading, label, locale = DEFAULT_LOCALE }: { slides: Slide[]; heading: string; label: string; locale?: Locale }) {
  const t = getDictionary(locale).slider;
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const count = slides.length;

  const go = useCallback((i: number) => setCurrent((i + count) % count), [count]);

  useEffect(() => {
    if (!playing || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const t = setInterval(() => setCurrent((p) => (p + 1) % count), 6000);
    return () => clearInterval(t);
  }, [playing, count]);

  if (!count) return null;
  const slide = slides[current] ?? slides[0]!;

  return (
    <section className="on-dark relative isolate bg-deep text-white" aria-roledescription="carousel" aria-label={label}>
      {/* Full-width photo in the photos' own 3:2 proportion, anchored to the
          bottom: the yacht is always whole; a 4:3 photo only loses some sky. */}
      <div className="relative aspect-[3/2] w-full overflow-hidden md:max-h-none">
        {slides.map((s, i) =>
          s.image ? (
            <div
              key={s.href + i}
              aria-hidden={i !== current}
              className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? "opacity-100" : "opacity-0"}`}
            >
              <Image
                src={s.image.url}
                alt={i === 0 ? s.image.alt : ""}
                fill
                sizes="100vw"
                quality={80}
                className="object-cover object-bottom"
                {...(i === 0 ? { priority: true, fetchPriority: "high" as const } : { loading: "lazy" as const })}
              />
            </div>
          ) : null,
        )}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-r from-black/60 via-black/20 to-transparent md:block" />
        {/* drifting light particles + white wave edge, as on the original site */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="hero-particle"
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, ["--d" as string]: `${p.d}s`, ["--delay" as string]: `${p.delay}s`, ["--dx" as string]: `${p.dx}px`, ["--o" as string]: p.o }}
            />
          ))}
        </div>
        <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-[4vw] max-h-16 min-h-6 w-full fill-white">
          <path d="M0 0h1440v34c-160-26-330-30-520-14C700 38 520 58 330 52 190 47 80 30 0 22Z" />
        </svg>
      </div>

      <div className="md:absolute md:inset-x-0 md:top-0 md:pt-[14%]">
        <div className="shell pb-24 pt-8 md:py-0">
          <div className="max-w-2xl" aria-live={playing ? "off" : "polite"}>
            <h1 className="eyebrow mb-4 text-gold">{heading}</h1>
            <p key={`t-${current}`} className="animate-slide-up mb-5 text-3xl font-black leading-tight md:text-4xl md:drop-shadow-lg lg:text-5xl">
              {slide.title}
            </p>
            {slide.subtitle ? (
              <p key={`s-${current}`} className="animate-slide-up-delay mb-8 max-w-xl text-base leading-relaxed text-neutral-100 md:text-lg md:drop-shadow">
                {slide.subtitle}
              </p>
            ) : null}
            <Link key={`c-${current}`} href={slide.href} className="btn-solid animate-slide-up-delay-2 group h-12 px-8">
              {slide.cta}
              <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {count > 1 ? (
        <div className="absolute inset-x-0 bottom-6 z-10">
          <div className="shell flex items-center gap-4">
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.href + i}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    go(i);
                  }}
                  aria-label={fill(t.show, { n: i + 1, title: s.title })}
                  aria-current={i === current ? "true" : undefined}
                  className="flex h-6 items-center"
                >
                  <span className={`block h-1.5 rounded-full transition-all ${i === current ? "w-8 bg-gold" : "w-3 bg-white/50 hover:bg-white/80"}`} />
                </button>
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? t.pause : t.play}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-gold"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  go(current - 1);
                }}
                aria-label={t.previous}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-gold"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  go(current + 1);
                }}
                aria-label={t.next}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-gold"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
