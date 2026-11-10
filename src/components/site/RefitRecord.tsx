import Link from "next/link";
import { Anchor, ArrowRight, Cpu, Hammer, PaintBucket, ShieldCheck, Sofa } from "lucide-react";
import type { RefitCapabilityKey, RefitRecord as RefitData } from "@/lib/data/refit";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { RefitExplorer } from "./RefitExplorer";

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
                  <li key={key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-gold/40" data-reveal data-spotlight>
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
        <RefitExplorer
          listLabel={t.recentTitle}
          viewLabel={t.viewProject}
          items={recent.map((p) => ({
            slug: p.slug,
            title: p.title,
            href: r.project(p.slug),
            year: p.year,
            length: p.length,
            highlights: p.highlights,
            cover: p.cover ? { url: p.cover.url, width: p.cover.width, height: p.cover.height, alt: p.cover.alt } : null,
          }))}
        />
      </div>
    </section>
  );
}
