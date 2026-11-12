import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Eyebrow } from "./Eyebrow";
import { StatCounter } from "./StatCounter";

export type Feature = { title: string; text: string; href?: string; Icon: LucideIcon };
export type Stat = { Icon: LucideIcon; value: string; label: string };

/**
 * Service card: gold gradient icon tile, outlined index numeral, read-more row
 * with a circular arrow and a gold bar that sweeps in on hover. The first card
 * (refit, the core business) is the dark, highlighted one.
 */
function FeatureCard({ feature, index, moreLabel }: { feature: Feature; index: number; moreLabel?: string }) {
  const { Icon } = feature;
  const featured = index === 0;
  const body = (
    <>
      {featured ? <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/25 blur-3xl" /> : null}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-5 top-3 select-none text-7xl font-black leading-none text-transparent transition-transform duration-500 group-hover:-translate-y-1 ${
          featured ? "[-webkit-text-stroke:1.5px_rgb(203_170_92/0.55)]" : "[-webkit-text-stroke:1.5px_rgb(203_170_92/0.35)]"
        }`}
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <span
        aria-hidden="true"
        className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold to-gold-dark text-ink shadow-lg shadow-gold/30 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
      >
        <Icon className="h-7 w-7" />
      </span>

      <h3 className={`relative mt-8 text-xl font-bold leading-snug transition-colors ${featured ? "text-white" : "text-neutral-900 group-hover:text-gold-ink"}`}>{feature.title}</h3>
      <p className={`relative mt-3 text-sm leading-relaxed ${featured ? "text-neutral-300" : "text-neutral-600"}`}>{feature.text}</p>

      {feature.href ? (
        <span className={`relative mt-auto flex items-center justify-between border-t pt-5 text-sm font-bold ${featured ? "border-white/15 text-gold" : "border-neutral-200 text-gold-ink"}`}>
          {moreLabel}
          <span
            aria-hidden="true"
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-ink ${
              featured ? "border-white/25" : "border-neutral-300"
            }`}
          >
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-45" />
          </span>
        </span>
      ) : null}

      <span aria-hidden="true" className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-gold to-gold-dark transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
    </>
  );
  const cls = `group relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-3xl border p-7 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${
    featured ? "border-deep bg-deep shadow-xl shadow-black/20 hover:shadow-black/30" : "border-neutral-200 bg-gradient-to-b from-white to-bone/70 hover:border-gold/50 hover:shadow-gold/15"
  }`;
  return (
    <li data-reveal>
      {feature.href ? (
        <Link href={feature.href} className={cls} data-spotlight>
          {body}
        </Link>
      ) : (
        <div className={cls} data-spotlight>
          {body}
        </div>
      )}
    </li>
  );
}

/**
 * About section: heading and intro in two top-aligned columns split by a gold
 * rule (first sentence of the intro as a lead), then the service points as numbered cards
 * (refit first), stat cards and a CTA.
 */
export function AboutShowcase({
  id,
  label,
  title,
  intro,
  features,
  stats,
  cta,
  moreLabel,
}: {
  id: string;
  label: string;
  title: string;
  intro: string;
  features: Feature[];
  stats: Stat[];
  cta?: { href: string; label: string };
  /** "Read more" text on the service cards. */
  moreLabel?: string;
}) {
  // First sentence as a darker lead, the rest as body copy.
  const cut = intro.search(/[.!?]\s/);
  const lead = cut > 0 ? intro.slice(0, cut + 1) : intro;
  const rest = cut > 0 ? intro.slice(cut + 2).trim() : "";

  return (
    <section className="relative overflow-hidden bg-white py-20 lg:py-28" aria-labelledby={id}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-10 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="shell relative">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_1px_minmax(0,7fr)] lg:gap-14">
          <div data-reveal>
            <Eyebrow className="mb-5 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {label}
            </Eyebrow>
            <h2 id={id} className="display-2 text-balance text-neutral-900">
              {title}
            </h2>
          </div>

          {/* Full-height gold rule between the two columns */}
          <div aria-hidden="true" className="hidden bg-gradient-to-b from-gold via-gold/50 to-transparent lg:block" />

          <div data-reveal className="lg:pt-9">
            <p className="text-lg font-semibold leading-relaxed text-neutral-900 lg:text-xl">{lead}</p>
            {rest ? <p className="mt-4 text-base leading-relaxed text-neutral-600">{rest}</p> : null}
            {cta ? (
              <Link
                href={cta.href}
                className="group mt-7 inline-flex h-12 items-center gap-3 rounded-full border border-gold/60 bg-white pl-6 pr-2 text-sm font-bold text-ink shadow-sm transition-all duration-300 hover:border-gold hover:bg-gold hover:shadow-md"
              >
                {cta.label}
                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-gold">
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ) : null}
          </div>
        </div>

        {stats.length ? (
          <ul className="mt-14 grid grid-cols-1 divide-y divide-neutral-200 rounded-3xl border border-neutral-200 bg-bone/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map(({ Icon, value, label: statLabel }) => (
              <li key={statLabel} className="flex items-center gap-5 px-8 py-7" data-reveal data-spotlight>
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold-ink">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <strong className="block text-3xl font-black leading-none text-neutral-900 lg:text-4xl">
                    <StatCounter value={value} />
                  </strong>
                  <span className="mt-1.5 block text-xs font-semibold uppercase leading-snug tracking-wide text-neutral-500">{statLabel}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} moreLabel={moreLabel} />
          ))}
        </ul>
      </div>
    </section>
  );
}
