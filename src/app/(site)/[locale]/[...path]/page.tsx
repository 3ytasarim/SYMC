import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { Phone } from "lucide-react";
import { ServiceCard } from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/Eyebrow";
import { JsonLd } from "@/components/site/JsonLd";
import { MediaText } from "@/components/site/MediaText";
import { RichText } from "@/components/site/RichText";
import { SimpleBanner } from "@/components/site/SimpleBanner";
import { getImageByKey } from "@/lib/data/media-lookup";
import { PAGE_BANNER_KEY, SERVICE_CONTENT_KEYS } from "@/lib/data/page-images";
import { findRedirect } from "@/lib/data/redirects";
import { getPublishedServices, getServiceBySlug } from "@/lib/data/services";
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

// Refit page: photo | text | photo, as on the original site; the others: photo left, text right.
const TRIO = new Set(["retrofit-refit-services"]);
// Pages whose original text has no bullet list (the list stays in the data and structured data).
const HIDE_HIGHLIGHTS = new Set(["project-management-and-consultancy"]);
// New Construction keeps its own shipyard photo as page title photo (as on the original site).
const OWN_HERO_BANNER = new Set(["new-construction"]);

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
  const [s, allServices] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale)]);
  const path = r.service(svc.slug);
  const url = absoluteUrl(path);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.title, path: r.services },
    { name: svc.title, path },
  ];
  const others = allServices.filter((x) => x.slug !== svc.slug);
  // Content photos: the original site's own photo where one is set (page-images.ts),
  // otherwise the gallery, otherwise the hero photo.
  const ownImages = (await Promise.all((SERVICE_CONTENT_KEYS[svc.slug] ?? []).map((key) => getImageByKey(key, locale)))).filter((x) => x !== null);
  const contentImages = ownImages.length ? ownImages : svc.gallery.length ? svc.gallery.slice(0, 2) : svc.heroImage ? [svc.heroImage] : [];
  const bannerImage = OWN_HERO_BANNER.has(svc.slug) ? svc.heroImage : await getImageByKey(PAGE_BANNER_KEY, locale);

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
      <SimpleBanner locale={locale} eyebrow={t.detailEyebrow} title={svc.title} crumbs={crumbs} image={bannerImage} />

      <section className="bg-white py-16 md:py-24">
        <div className="shell">
          <MediaText images={contentImages} variant={TRIO.has(svc.slug) ? "trio" : "split"}>
            <h2 className="display-2 mb-6 text-gold-ink">{svc.title}</h2>
            <RichText html={svc.content} className="[&_h2]:text-gold-ink md:[&_h2]:text-3xl" />
            {svc.highlights.length && !HIDE_HIGHLIGHTS.has(svc.slug) ? (
              <ul aria-label={t.included} className="mt-8 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                {svc.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 border-b border-neutral-100 py-2.5 text-[15px] leading-snug text-neutral-700">
                    <span aria-hidden="true" className="mt-[0.4em] h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-gold to-gold-dark" />
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={r.contact} className="btn-solid">
                {dict.common.contactUs}
              </Link>
              {s.phone ? (
                <a href={telHref(s.phone)} className="btn-ghost">
                  <Phone aria-hidden="true" className="h-4 w-4" />
                  {s.phone}
                </a>
              ) : null}
            </div>
          </MediaText>
        </div>
      </section>

      {others.length ? (
        <section className="bg-bone py-20" aria-labelledby="other-services">
          <div className="shell">
            <SectionHeading id="other-services" label={t.exploreLabel} title={t.otherServices} />
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <ServiceCard locale={locale} href={r.service(o.slug)} title={o.title} summary={o.shortDescription} image={o.heroImage} imageClass="h-56" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

    </>
  );
}
