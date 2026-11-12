import type { Metadata } from "next";
import { CtaBand } from "@/components/site/CtaBand";
import { EditorialHero } from "@/components/site/EditorialHero";
import { FeatureCards, type FeatureCard } from "@/components/site/FeatureCards";
import { JsonLd } from "@/components/site/JsonLd";
import { ProcessTimeline } from "@/components/site/ProcessTimeline";
import { getImageByKey } from "@/lib/data/media-lookup";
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

  const f = dict.home.features;
  const cards: FeatureCard[] = [
    // Same order as the services: refit first (the core business), then new build,
    // yacht management, project management last.
    { art: "refit", ...f.refit, href: has("retrofit-refit-services") ? r.service("retrofit-refit-services") : undefined },
    { art: "partner", ...f.newBuild, href: has("new-construction") ? r.service("new-construction") : undefined },
    {
      art: "management",
      ...f.yachtManagement,
      href: has("yacht-management-service") ? r.service("yacht-management-service") : undefined,
    },
    {
      art: "team",
      ...f.projectManagement,
      href: has("project-management-and-consultancy") ? r.service("project-management-and-consultancy") : undefined,
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      <EditorialHero
        locale={locale}
        eyebrow={t.eyebrow}
        title={t.heroTitle}
        titleLine2={t.heroTitle2}
        description={t.intro}
        crumbs={crumbs}
        primaryCta={{ href: r.contact, label: t.contact }}
        secondaryCta={{ href: r.projects, label: t.completedProjects }}
      />

      <ProcessTimeline
        id="expertise-title"
        eyebrow={t.expertiseEyebrow}
        title={t.expertiseTitle}
        description={t.expertise}
        steps={t.steps.map((title) => ({ title }))}
        stepLabel={t.step}
      />

      <section className="bg-bone py-20 md:py-28" aria-labelledby="care-title">
        <div className="shell">
          <div className="mx-auto mb-14 max-w-2xl text-center" data-reveal>
            <p className="eyebrow text-gold-ink">{t.careEyebrow}</p>
            <h2 id="care-title" className="display-2 mt-4 text-balance text-neutral-900">
              {t.careTitle}
            </h2>
            <div aria-hidden="true" className="section-divider mx-auto mt-6 w-24" />
          </div>
          <FeatureCards cards={cards} labels={t.art} readMore={dict.common.readMore} />
        </div>
      </section>

      <CtaBand locale={locale} phone={s.phone} />
    </>
  );
}
