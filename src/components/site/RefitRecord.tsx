import Link from "next/link";
import { Anchor, ArrowRight, Calendar, Cpu, Hammer, PaintBucket, Ruler, ShieldCheck, Sofa } from "lucide-react";
import type { RefitCapabilityKey, RefitRecord as RefitData } from "@/lib/data/refit";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { SailMark } from "./Icons";
import { SiteImage } from "./SiteImage";

const ICONS: { [K in RefitCapabilityKey]: React.ComponentType<{ className?: string }> } = {
  paint: PaintBucket,
  machinery: Cpu,
  classFlag: ShieldCheck,
  systems: Anchor,
  interior: Sofa,
  structure: Hammer,
};

/**
 * Refit track record (refit yards such as Pendennis or MB92 lead with their
 * delivered refits): capability groups backed by the yachts that received that
 * work, then the refits themselves, newest first. All data comes from the
 * refit projects in the admin panel.
 */
export function RefitRecord({ record, locale, limit = 4 }: { record: RefitData; locale: Locale; limit?: number }) {
  if (!record.projects.length) return null;
  const t = getDictionary(locale).refit;
  const r = routesFor(locale);
  const recent = record.projects.slice(0, limit);

  return (
    <section className="on-dark relative isolate overflow-hidden bg-deep py-20 text-white md:py-28" aria-labelledby="refit-title">
      <div aria-hidden="true" className="absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-gold/10 blur-3xl" />
      <div className="shell">
        <div className="mx-auto mb-14 max-w-2xl text-center" data-reveal>
          <p className="eyebrow text-gold">{t.label}</p>
          <h2 id="refit-title" className="display-2 mt-4 text-balance">
            {t.title}
          </h2>
          <p className="mt-4 text-neutral-300">{t.subtitle}</p>
          <div aria-hidden="true" className="section-divider mx-auto mt-6 w-24" />
        </div>

        {record.capabilities.length ? (
          <>
            <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-neutral-400">{t.capabilitiesTitle}</h3>
            <ul className="mb-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {record.capabilities.map(({ key, projects }) => {
                const Icon = ICONS[key];
                return (
                  <li key={key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-gold/40" data-reveal>
                    <div className="mb-4 flex items-center gap-3">
                      <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold/15">
                        <Icon className="h-5 w-5 text-gold" />
                      </span>
                      <h4 className="text-lg font-bold">{t.caps[key]}</h4>
                    </div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">{t.deliveredOn}</p>
                    <ul className="flex flex-wrap gap-2">
                      {projects.slice(0, 5).map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={r.project(p.slug)}
                            className="inline-flex min-h-8 items-center rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-neutral-200 transition-colors hover:border-gold hover:text-gold"
                          >
                            {p.yachtName || p.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">{t.recentTitle}</h3>
          <Link href={r.projects} className="group inline-flex items-center gap-2 text-sm font-bold text-gold hover:text-white">
            {t.all}
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((p) => (
            <li key={p.slug} data-reveal>
              <Link href={r.project(p.slug)} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-xl">
                <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
                  {p.cover ? (
                    <SiteImage image={p.cover} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-neutral-400">
                      <SailMark className="h-12 w-12" />
                    </div>
                  )}
                  {p.year ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-deep/85 px-3 py-1 text-xs font-bold text-gold backdrop-blur">
                      <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
                      {p.year}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="text-lg font-black leading-snug group-hover:text-gold-ink">{p.title}</h4>
                  {p.length ? (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
                      <Ruler aria-hidden="true" className="h-3.5 w-3.5" />
                      {p.length}
                    </p>
                  ) : null}
                  {p.highlights.length ? (
                    <ul className="mt-4 space-y-1.5 border-t border-neutral-100 pt-4 text-sm text-neutral-600">
                      {p.highlights.map((h) => (
                        <li key={h} className="flex gap-2">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                          <span className="line-clamp-2">{h}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-gold-ink">
                    {t.viewProject}
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
