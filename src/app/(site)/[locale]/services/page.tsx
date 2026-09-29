import type { Metadata } from "next";
import { ServiceCard } from "@/components/site/Cards";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { getPublishedServices } from "@/lib/data/services";
import { getSiteSettings } from "@/lib/data/settings";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { itemListEntity, ids, pageGraph } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, routes, routesFor } from "@/lib/seo/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeFrom(params);
  const t = getDictionary(locale).services;
  const services = await getPublishedServices(locale);
  return buildMetadata({ title: t.title, description: t.metaDescription, path: routes.services, locale, image: services[0]?.heroImage });
}

export default async function ServicesPage({ params }: Props) {
  const locale = await localeFrom(params);
  const dict = getDictionary(locale);
  const t = dict.services;
  const r = routesFor(locale);
  const [s, services] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale)]);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.title, path: r.services },
  ];
  const lastModified = services.reduce<Date | null>((max, x) => (!max || x.updatedAt > max ? x.updatedAt : max), null);
  const jsonLd = await pageGraph(s, {
    path: r.services,
    type: "CollectionPage",
    name: t.title,
    description: t.metaDescription,
    crumbs,
    dateModified: lastModified,
    entities: [itemListEntity(r.services, services.map((x) => ({ name: x.title, path: r.service(x.slug) })))],
    mainEntityId: ids.entity(absoluteUrl(r.services), "itemlist"),
    locale,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero locale={locale} title={t.title} eyebrow={t.eyebrow} crumbs={crumbs} />
      <section className="bg-bone py-16 md:py-20">
        <ul className="shell grid grid-cols-1 gap-6 sm:grid-cols-2">
          {services.map((svc) => (
            <li key={svc.slug} data-reveal>
              <ServiceCard
                as="h2"
                locale={locale}
                href={r.service(svc.slug)}
                title={svc.title}
                summary={svc.shortDescription}
                image={svc.heroImage}
                imageClass="h-80 md:h-96"
                sizes="(min-width: 640px) 620px, 100vw"
              />
            </li>
          ))}
        </ul>
      </section>
      <CtaBand locale={locale} phone={s.phone} />
    </>
  );
}
