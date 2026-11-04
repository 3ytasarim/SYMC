"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { SiteImage } from "@/lib/data/media";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionary";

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
    <section
      className="on-dark relative isolate overflow-hidden bg-deep text-white"
      aria-roledescription="carousel"
      aria-label={label}
    >
      {/* gold glow + fine grid instead of a cropped full-bleed photo */}
      <div aria-hidden="true" className="absolute -left-40 top-1/3 -z-10 h-[36rem] w-[36rem] rounded-full bg-gold/15 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-32 -top-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:64px_64px]"
      />

      <div className="shell grid items-center gap-10 pb-24 pt-12 md:pt-16 lg:min-h-[680px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:pb-28">
        <div className="max-w-2xl" aria-live={playing ? "off" : "polite"}>
          <h1 className="eyebrow mb-4 text-gold">{heading}</h1>
          <p key={`t-${current}`} className="animate-slide-up mb-5 text-3xl font-black leading-tight md:text-4xl xl:text-5xl">
            {slide.title}
          </p>
          {slide.subtitle ? (
            <p key={`s-${current}`} className="animate-slide-up-delay mb-8 max-w-xl text-base leading-relaxed text-neutral-200 md:text-lg">
              {slide.subtitle}
            </p>
          ) : null}
          <Link key={`c-${current}`} href={slide.href} className="btn-solid animate-slide-up-delay-2 group h-12 px-8">
            {slide.cta}
            <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Each photo keeps its own proportions: whole image, no cropping, no letterbox bars. */}
        <div className="relative h-[260px] sm:h-[400px] lg:h-[560px]">
          {slides.map((s, i) =>
            s.image ? (
              <div
                key={s.href + i}
                aria-hidden={i !== current}
                className={`absolute inset-0 flex items-center justify-center transition-all duration-1000 ${i === current ? "scale-100 opacity-100" : "pointer-events-none scale-[0.97] opacity-0"}`}
              >
                <Image
                  src={s.image.url}
                  alt={i === 0 ? s.image.alt : ""}
                  width={s.image.width}
                  height={s.image.height}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  quality={80}
                  className="h-auto max-h-full w-auto max-w-full rounded-2xl shadow-2xl shadow-black/50 outline outline-1 outline-offset-[10px] outline-gold/40"
                  {...(i === 0 ? { priority: true, fetchPriority: "high" as const } : { loading: "lazy" as const })}
                />
              </div>
            ) : null,
          )}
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
