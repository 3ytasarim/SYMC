import type { Metadata } from "next";
import { ViewAll } from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/Eyebrow";
import { HomeHero } from "@/components/site/HomeHero";
import { JsonLd } from "@/components/site/JsonLd";
import { Marquee } from "@/components/site/Marquee";
import { ServicesBento, type BentoTile } from "@/components/site/ServicesBento";
import { getImageByKey } from "@/lib/data/media-lookup";
import { getRefitRecord } from "@/lib/data/refit";
import { getPublishedServices } from "@/lib/data/services";
import { getSiteSettings } from "@/lib/data/settings";
import { fill, getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { pageGraph } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { routes, routesFor } from "@/lib/seo/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

// Client-supplied photographs for the services bento (media library keys).
const BENTO_IMAGE_KEYS = {
  "project-management-and-consultancy": "home/services/project-management-superyacht-moored-at-quay.jpg",
  "retrofit-refit-services": "home/services/refit-motor-yacht-underway-at-sea.jpg",
  "yacht-management-service": "home/services/yacht-management-superyacht-at-sunset.jpg",
  contact: "home/services/work-with-us-superyacht-in-travel-lift.jpg",
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeFrom(params);
  const s = await getSiteSettings(locale);
  const t = getDictionary(locale).home;
  return buildMetadata({
    title: s.defaultSeoTitle || t.seoTitle,
    absoluteTitle: true,
    description: s.defaultSeoDescription || s.description,
    path: routes.home,
    locale,
    image: s.homeHeroImage,
  });
}

/**
 * Homepage, kept as simple as the original symc.com.tr: hero with the motto,
 * the completed-projects ticker, then the services as photo cards (the last
 * one is the "work with us" call to action).
 */
export default async function HomePage({ params }: Props) {
  const locale = await localeFrom(params);
  const t = getDictionary(locale);
  const h = t.home;
  const r = routesFor(locale);
  const [s, services, refit] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale), getRefitRecord(locale)]);
  const bentoImages = await Promise.all(Object.values(BENTO_IMAGE_KEYS).map((key) => getImageByKey(key, locale)));
  const bentoImage = Object.fromEntries(Object.keys(BENTO_IMAGE_KEYS).map((k, i) => [k, bentoImages[i] ?? null]));

  // The four services (client-supplied photographs, falling back to each
  // service's hero image) followed by the "work with us" call to action.
  const bentoTiles: BentoTile[] = [
    ...services.map((svc, i) => ({
      href: r.service(svc.slug),
      label: fill(h.serviceNumber, { n: String(i + 1).padStart(2, "0") }),
      title: svc.title,
      text: svc.shortDescription,
      image: bentoImage[svc.slug] ?? svc.heroImage,
    })),
    {
      href: r.contact,
      label: h.contactTile,
      title: t.cta.title,
      text: t.cta.shortText,
      image: bentoImage.contact ?? null,
      cta: t.common.contactSymc,
    },
  ];

  // Hero: one photograph (the original homepage yacht) carrying the refit message.
  const refitService = services.find((svc) => svc.slug === "retrofit-refit-services");

  const jsonLd = await pageGraph(s, {
    path: r.home,
    name: s.defaultSeoTitle || h.seoTitle,
    description: s.defaultSeoDescription || s.description,
    aboutOrganization: true,
    primaryImage: s.homeHeroImage,
    dateModified: s.updatedAt,
    locale,
  });

  return (
    <>
      <JsonLd data={jsonLd} />

      <HomeHero
        image={s.homeHeroImage}
        heading={h.heroHeading}
        line={h.heroLine}
        words={h.heroWords}
        h1={h.heroH1}
        motto={h.heroTitle}
        text={refitService?.shortDescription ?? h.heroIntro}
        primary={{ href: refitService ? r.service(refitService.slug) : r.services, label: refitService?.title ?? t.common.discover }}
        secondary={{ href: r.contact, label: t.nav.refitQuote }}
        scrollLabel={h.heroScroll}
        scrollTo="#services"
      />

      <Marquee
        label={h.marqueeLabel}
        items={refit.projects.map((p) => ({ label: p.year ? `${p.title} · ${p.year}` : p.title, href: r.project(p.slug) }))}
      />

      <section id="services" className="bg-bone py-20" aria-labelledby="services-title">
        <div className="shell">
          <SectionHeading id="services-title" label={h.servicesLabel} title={h.servicesTitle} />
          <ServicesBento tiles={bentoTiles} locale={locale} />
          <ViewAll href={r.projects}>{h.viewAllProjects}</ViewAll>
        </div>
      </section>
    </>
  );
}
