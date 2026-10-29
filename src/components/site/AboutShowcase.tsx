import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Eyebrow } from "./Eyebrow";
import { StatCounter } from "./StatCounter";

export type Feature = { title: string; text: string; href?: string; Icon: LucideIcon };
export type Stat = { Icon: LucideIcon; value: string; label: string };

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const { Icon } = feature;
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold-50 text-gold-ink transition-colors duration-300 group-hover:bg-gold group-hover:text-ink"
        >
          <Icon className="h-6 w-6" />
        </span>
        <span aria-hidden="true" className="text-sm font-black text-neutral-300">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <h3 className="mt-5 text-lg font-bold text-neutral-900 transition-colors group-hover:text-gold-ink">{feature.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600">{feature.text}</p>
      {feature.href ? <ArrowRight aria-hidden="true" className="mt-auto h-4 w-4 pt-4 text-gold-ink transition-transform group-hover:translate-x-1" /> : null}
    </>
  );
  const cls = "group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow duration-300 hover:shadow-lg";
  return (
    <li data-reveal>
      {feature.href ? (
        <Link href={feature.href} className={cls}>
          {body}
        </Link>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}

/**
 * About section (Greek Harmony pattern without the centre photo): centred
 * heading + divider, framed intro, the service points as numbered cards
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
}: {
  id: string;
  label: string;
  title: string;
  intro: string;
  features: Feature[];
  stats: Stat[];
  cta?: { href: string; label: string };
}) {
  const statCols = stats.length >= 3 ? "sm:grid-cols-3 max-w-4xl" : "sm:grid-cols-2 max-w-2xl";
  return (
    <section className="relative overflow-hidden bg-white py-20 lg:py-28" aria-labelledby={id}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-10 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="shell relative">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <Eyebrow className="mb-4">{label}</Eyebrow>
          <h2 id={id} className="display-2 text-balance text-neutral-900">
            {title}
          </h2>
          <div aria-hidden="true" className="section-divider mx-auto mt-6 w-24" />
          <p className="mt-8 rounded-xl border border-dashed border-gold/60 bg-gold-50/40 px-6 py-5 text-base leading-relaxed text-neutral-600">
            {intro}
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </ul>

        {stats.length ? (
          <ul className={`mx-auto mt-16 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-12 md:gap-6 ${statCols}`}>
            {stats.map(({ Icon, value, label: statLabel }) => (
              <li
                key={statLabel}
                className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-white p-6 text-center transition-shadow duration-300 hover:shadow-lg"
                data-reveal
              >
                <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold-ink">
                  <Icon className="h-6 w-6" />
                </span>
                <strong className="mt-4 text-3xl font-black text-neutral-900">
                  <StatCounter value={value} />
                </strong>
                <span className="mt-2 text-xs uppercase leading-snug tracking-wide text-neutral-600">{statLabel}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {cta ? (
          <div className="mt-12 text-center">
            <Link href={cta.href} className="btn-solid group h-12 px-8">
              {cta.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
