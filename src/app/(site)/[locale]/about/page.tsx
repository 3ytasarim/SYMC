import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { JsonLd } from "@/components/site/JsonLd";
import { MediaText } from "@/components/site/MediaText";
import { SimpleBanner } from "@/components/site/SimpleBanner";
import { getImageByKey } from "@/lib/data/media-lookup";
import { PAGE_BANNER_KEY } from "@/lib/data/page-images";
import { getPublishedServices } from "@/lib/data/services";
import { getSiteSettings } from "@/lib/data/settings";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { resolveLogo } from "@/lib/seo/images";
import { pageGraph } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { routes, routesFor } from "@/lib/seo/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

// Social-share image only (the page itself shows the logo instead of a photograph).
const SHARE_IMAGE_KEY = "projects/my-duke-town-36-5m/my-duke-town-36-5m-hull-paint-refit-shed.jpg";
// Original WordPress "About" page modification date.
const ABOUT_UPDATED = new Date("2022-08-18T22:16:53+03:00");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeFrom(params);
  const t = getDictionary(locale).about;
  return buildMetadata({ title: t.metaTitle, description: t.metaDescription, path: routes.about, locale, image: await getImageByKey(SHARE_IMAGE_KEY, locale) });
}

export default async function AboutPage({ params }: Props) {
  const locale = await localeFrom(params);
  const dict = getDictionary(locale);
  const t = dict.about;
  const r = routesFor(locale);
  const [s, services] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale)]);
  const logo = await resolveLogo(s);
  const has = (slug: string) => services.some((svc) => svc.slug === slug);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.breadcrumb, path: r.about },
  ];
  const jsonLd = await pageGraph(s, {
    path: r.about,
    type: "AboutPage",
    name: t.title,
    description: t.metaDescription,
    crumbs,
    primaryImage: logo,
    aboutOrganization: true,
    dateModified: ABOUT_UPDATED,
    locale,
  });

  const banner = await getImageByKey(PAGE_BANNER_KEY, locale);
  const f = dict.home.features;
  // Same order as the services: refit first (the core business), then new build,
  // yacht management, project management last.
  const cards = [
    { ...f.refit, slug: "retrofit-refit-services" },
    { ...f.newBuild, slug: "new-construction" },
    { ...f.yachtManagement, slug: "yacht-management-service" },
    { ...f.projectManagement, slug: "project-management-and-consultancy" },
  ].filter((c) => has(c.slug));

  // Kept as plain as the original symc.com.tr About page: title photo, photo +
  // text, the service points. No animation.
  return (
    <>
      <JsonLd data={jsonLd} />

      <SimpleBanner locale={locale} eyebrow={t.eyebrow} title={t.title} crumbs={crumbs} image={banner} />

      <section className="bg-white py-16 md:py-24">
        <div className="shell">
          <MediaText images={s.homeHeroImage ? [s.homeHeroImage] : []}>
            <p className="eyebrow text-gold-ink">{t.expertiseEyebrow}</p>
            <h2 className="display-3 mb-6 mt-3 text-neutral-900">
              {t.heroTitle} {t.heroTitle2}
            </h2>
            <p className="text-lg font-semibold leading-relaxed text-neutral-900">{t.intro}</p>
            <p className="mt-4 leading-relaxed text-neutral-600">{t.expertise}</p>
            <ul className="mt-6 space-y-3">
              {t.steps.map((step) => (
                <li key={step} className="flex items-start gap-2.5 text-sm font-semibold text-neutral-800">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" />
                  {step}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={r.contact} className="btn-solid">
                {t.contact}
              </Link>
              <Link href={r.projects} className="btn-ghost">
                {t.completedProjects}
              </Link>
            </div>
          </MediaText>
        </div>
      </section>

      {cards.length ? (
        <section className="bg-bone py-16 md:py-24" aria-labelledby="care-title">
          <div className="shell">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="eyebrow text-gold-ink">{t.careEyebrow}</p>
              <h2 id="care-title" className="display-2 mt-4 text-balance text-neutral-900">
                {t.careTitle}
              </h2>
            </div>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={r.service(c.slug)}
                    className="group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-colors hover:border-gold"
                  >
                    <h3 className="text-lg font-bold text-neutral-900">{c.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">{c.text}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-gold-ink">
                      {dict.common.readMore}
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
