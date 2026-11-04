import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { Anchor, ArrowLeft, CheckCircle2, ClipboardList, Compass, HardHat, type LucideIcon, Paintbrush, Phone, Ruler, Ship, Users, Wrench } from "lucide-react";
import { ServiceCard } from "@/components/site/Cards";
import { CtaBand } from "@/components/site/CtaBand";
import { RefitRecord } from "@/components/site/RefitRecord";
import { SectionHeading } from "@/components/site/Eyebrow";
import { DecoratedImage } from "@/components/site/DecoratedImage";
import { EditorialHero } from "@/components/site/EditorialHero";
import { JsonLd } from "@/components/site/JsonLd";
import { RichText } from "@/components/site/RichText";
import { findRedirect } from "@/lib/data/redirects";
import { getPublishedServices, getServiceBySlug } from "@/lib/data/services";
import { getRefitRecord, type RefitRecord as RefitData } from "@/lib/data/refit";
import { getSiteSettings, telHref } from "@/lib/data/settings";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { ids, pageGraph, serviceEntity } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, routes, routesFor } from "@/lib/seo/site";
import { SLUG_PATTERN } from "@/lib/content/slug";

/**
 * Catch-all for every URL not matched by a static route:
 *  1. /<slug>/ → service detail. Services live at the site root
 *     (/new-construction/, /retrofit-refit-services/, …) to keep the legacy
 *     symc.com.tr URLs 1:1 (and /fr/<slug>/, /ru/<slug>/ in the other languages).
 *  2. otherwise → a DB-managed redirect (slug changes / manual) if one exists
 *  3. otherwise → a real HTTP 404.
 */
export const revalidate = 3600;
export const dynamicParams = true;

// Decorative corner icons around the service photograph.
const ICONS: Record<string, LucideIcon[]> = {
  "new-construction": [Ship, HardHat, Ruler, Anchor],
  "project-management-and-consultancy": [ClipboardList, HardHat, Compass, Users],
  "retrofit-refit-services": [Wrench, Paintbrush, Ship, Anchor],
  "yacht-management-service": [Anchor, Compass, Users, Ship],
};
const serviceIcons = (slug: string) => ICONS[slug] ?? [Anchor, Ship, Compass, Wrench];

export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string; path: string[] }> };

async function load(path: string[], locale: Locale) {
  const [slug] = path;
  if (path.length !== 1 || !slug || !SLUG_PATTERN.test(slug)) return null;
  return getServiceBySlug(slug, locale);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path, locale } = await params;
  if (!isLocale(locale)) return {};
  const svc = await load(path, locale);
  if (!svc) return {};
  return buildMetadata({
    title: svc.seoTitle || svc.title,
    description: svc.seoDescription || svc.shortDescription,
    path: routes.service(svc.slug),
    locale,
    image: svc.ogImage ?? svc.heroImage,
    index: svc.robotsIndex,
  });
}

export default async function ServicePage({ params }: Props) {
  const locale = await localeFrom(params);
  const { path: segments } = await params;
  const svc = await load(segments, locale);
  if (!svc) {
    // Legacy / slug-change redirects are stored for the English URLs.
    if (locale === DEFAULT_LOCALE) {
      const found = await findRedirect(`/${segments.map(encodeURIComponent).join("/")}/`);
      if (found) (found.statusCode === 302 ? redirect : permanentRedirect)(found.toPath);
    }
    notFound();
  }
  const dict = getDictionary(locale);
  const t = dict.services;
  const r = routesFor(locale);
  const isRefit = svc.slug === "retrofit-refit-services";
  const [s, allServices, refit] = await Promise.all([
    getSiteSettings(locale),
    getPublishedServices(locale),
    isRefit ? getRefitRecord(locale) : Promise.resolve<RefitData | null>(null),
  ]);
  const path = r.service(svc.slug);
  const url = absoluteUrl(path);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.title, path: r.services },
    { name: svc.title, path },
  ];
  const others = allServices.filter((x) => x.slug !== svc.slug);

  const jsonLd = await pageGraph(s, {
    path,
    name: svc.seoTitle || svc.title,
    description: svc.seoDescription || svc.shortDescription,
    crumbs,
    primaryImage: svc.heroImage,
    datePublished: svc.createdAt,
    dateModified: svc.updatedAt,
    mainEntityId: ids.entity(url, "service"),
    locale,
    entities: [
      serviceEntity({
        path,
        name: svc.title,
        description: svc.shortDescription,
        primaryImage: svc.heroImage,
        highlights: svc.highlights,
      }),
    ],
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <EditorialHero
        locale={locale}
        eyebrow={t.detailEyebrow}
        title={svc.title}
        description={svc.shortDescription}
        crumbs={crumbs}
        primaryCta={{ href: r.contact, label: dict.common.contactUs }}
        secondaryCta={{ href: r.services, label: dict.common.allServices }}
        collage={false}
      />

      <section className="bg-white py-16 md:py-24">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-14">
          <div className="min-w-0 lg:col-span-2">
            {svc.heroImage ? <DecoratedImage image={svc.heroImage} icons={serviceIcons(svc.slug)} priority /> : null}
            <div className={svc.heroImage ? "mt-14" : ""}>
              <p className="eyebrow text-gold-ink">{dict.common.overview}</p>
              <h2 className="display-3 mb-6 mt-3 text-neutral-900">{t.aboutService}</h2>
              <RichText html={svc.content} />
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-bone shadow-sm lg:sticky lg:top-28">
              <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-gold via-gold-dark to-gold" />
              <div className="p-6">
                {svc.highlights.length ? (
                  <>
                    <h2 className="mb-5 border-b border-neutral-200 pb-4 text-lg font-black text-neutral-900">{t.included}</h2>
                    <ul className="mb-6 space-y-3">
                      {svc.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-sm text-neutral-700">
                          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <div className={svc.highlights.length ? "border-t border-neutral-200 pt-6" : ""}>
                  <h2 className="mb-3 text-lg font-black text-neutral-900">{t.needService}</h2>
                  <p className="mb-6 text-sm leading-relaxed text-neutral-600">{t.needServiceText}</p>
                  <Link href={r.contact} className="btn-solid w-full">
                    {dict.common.contactUs}
                  </Link>
                  {s.phone ? (
                    <a href={telHref(s.phone)} className="btn-ghost mt-3 w-full">
                      <Phone aria-hidden="true" className="h-4 w-4" />
                      {s.phone}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
            <Link href={r.services} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-neutral-500 transition-colors hover:text-gold-ink">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> {dict.common.allServices}
            </Link>
          </aside>
        </div>
      </section>

      {refit ? <RefitRecord record={refit} locale={locale} limit={8} /> : null}

      {others.length ? (
        <section className="bg-bone py-20" aria-labelledby="other-services">
          <div className="shell">
            <SectionHeading id="other-services" label={t.exploreLabel} title={t.otherServices} />
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug} data-reveal>
                  <ServiceCard locale={locale} href={r.service(o.slug)} title={o.title} summary={o.shortDescription} image={o.heroImage} imageClass="h-56" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand locale={locale} phone={s.phone} />
    </>
  );
}
