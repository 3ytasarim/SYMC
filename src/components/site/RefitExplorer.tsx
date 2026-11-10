"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Calendar, CheckCircle2, Ruler } from "lucide-react";

export type ExplorerItem = {
  slug: string;
  title: string;
  href: string;
  year: number | null;
  length: string | null;
  highlights: string[];
  cover: { url: string; width: number; height: number; alt: string } | null;
};

/**
 * Refit showcase: a list of yachts on the left, the selected yacht on a stage
 * on the right. The stage takes the photo's own proportions, so every photo is
 * shown whole (no crop, no letterbox). Auto-advances until the visitor
 * interacts; static with reduced motion.
 */
export function RefitExplorer({ items, viewLabel, listLabel }: { items: ExplorerItem[]; viewLabel: string; listLabel: string }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auto || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    if (el) io.observe(el);
    const t = setInterval(() => visible && setActive((n) => (n + 1) % items.length), 5000);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [auto, items.length]);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };
  const item = items[active] ?? items[0];
  if (!item) return null;

  return (
    <div ref={root} className="grid items-start gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
      <ol aria-label={listLabel} className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:block lg:space-y-2 lg:overflow-visible lg:px-0 lg:pb-0">
        {items.map((it, i) => {
          const on = i === active;
          return (
            <li key={it.slug} className="snap-start">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => pick(i)}
                onMouseEnter={() => pick(i)}
                onFocus={() => pick(i)}
                className={`group relative flex w-60 shrink-0 items-center gap-4 overflow-hidden rounded-2xl border px-5 py-4 text-left transition-all duration-300 lg:w-full ${
                  on ? "border-gold/60 bg-white/10" : "border-white/10 bg-white/[0.03] hover:border-white/25"
                }`}
              >
                <span className={`text-sm font-black tabular-nums transition-colors ${on ? "text-gold" : "text-neutral-500"}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className={`block truncate font-bold transition-colors ${on ? "text-white" : "text-neutral-300"}`}>{it.title}</span>
                  {it.year ? <span className="text-xs font-semibold text-neutral-500">{it.year}</span> : null}
                </span>
                {/* progress bar while auto-playing */}
                {on && auto ? <span aria-hidden="true" className="refit-progress absolute bottom-0 left-0 h-0.5 bg-gold" /> : null}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="min-w-0" aria-live="polite">
        <div key={item.slug} className="refit-stage-in">
          {item.cover ? (
            <div className="relative mx-auto overflow-hidden rounded-3xl shadow-2xl shadow-black/40 ring-1 ring-white/10" style={{ aspectRatio: `${item.cover.width} / ${item.cover.height}`, maxWidth: `${Math.round((520 * item.cover.width) / item.cover.height)}px` }}>
              <Image src={item.cover.url} alt={item.cover.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" quality={80} className="object-cover" />
              {item.year ? (
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-bold text-gold backdrop-blur">
                  <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
                  {item.year}
                </span>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <h4 className="text-2xl font-black md:text-3xl">{item.title}</h4>
              {item.length ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-400">
                  <Ruler aria-hidden="true" className="h-4 w-4" />
                  {item.length}
                </p>
              ) : null}
              {item.highlights.length ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {item.highlights.map((h) => (
                    <li key={h} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-200">
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold" />
                      {h}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Link href={item.href} className="btn-solid btn-shine group h-12 shrink-0 px-7">
              {viewLabel}
              <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
