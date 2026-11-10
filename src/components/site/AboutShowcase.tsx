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
  const cls = "group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-lg";
  return (
    <li data-reveal>
      {feature.href ? (
        <Link href={feature.href} className={cls} data-spotlight>
          {body}
        </Link>
      ) : (
        <div className={cls} data-spotlight>{body}</div>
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
  return (
    <section className="relative overflow-hidden bg-white py-20 lg:py-28" aria-labelledby={id}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-10 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="shell relative">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-end lg:gap-16">
          <div data-reveal>
            <Eyebrow className="mb-4 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {label}
            </Eyebrow>
            <h2 id={id} className="display-2 text-balance text-neutral-900">
              {title}
            </h2>
          </div>
          <div data-reveal>
            <p className="border-l-2 border-gold pl-6 text-base leading-relaxed text-neutral-600 lg:text-lg">{intro}</p>
            {cta ? (
              <Link href={cta.href} className="group mt-6 inline-flex items-center gap-2 pl-6 text-sm font-bold text-gold-ink">
                <span className="border-b border-gold/50 pb-0.5 transition-colors group-hover:border-gold-ink">{cta.label}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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

        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
