import type { Metadata } from "next";
import { Award, ClipboardCheck, ClipboardList, Clock, Coins, Compass, Globe2, Headset, Ship, Wrench } from "lucide-react";
import { AboutShowcase, type Feature } from "@/components/site/AboutShowcase";
import { NewsCard, ViewAll } from "@/components/site/Cards";
import { CtaBand } from "@/components/site/CtaBand";
import { SectionHeading } from "@/components/site/Eyebrow";
import { HeroSlider, type Slide } from "@/components/site/HeroSlider";
import { JsonLd } from "@/components/site/JsonLd";
import { RefitRecord } from "@/components/site/RefitRecord";
import { ProjectTile } from "@/components/site/ProjectTiles";
import { ServicesBento, type BentoTile } from "@/components/site/ServicesBento";
import { getImageByKey } from "@/lib/data/media-lookup";
import { getPublishedPosts } from "@/lib/data/posts";
import { getPublishedProjects } from "@/lib/data/projects";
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

export default async function HomePage({ params }: Props) {
  const locale = await localeFrom(params);
  const t = getDictionary(locale);
  const h = t.home;
  const r = routesFor(locale);
  const [s, services, projects, posts, refit] = await Promise.all([
    getSiteSettings(locale),
    getPublishedServices(locale),
    getPublishedProjects(locale),
    getPublishedPosts(3, locale),
    getRefitRecord(locale),
  ]);
  const REFIT_ON_HOME = 4;
  const refitShown = new Set(refit.projects.slice(0, REFIT_ON_HOME).map((p) => p.slug));
  const bentoImages = await Promise.all(Object.values(BENTO_IMAGE_KEYS).map(getImageByKey));
  const bentoImage = Object.fromEntries(Object.keys(BENTO_IMAGE_KEYS).map((k, i) => [k, bentoImages[i] ?? null]));
  // Featured projects with photography first, then the rest.
  // (refits already shown in the refit track record are skipped)
  const rest = projects.filter((p) => !refitShown.has(p.slug));
  const homeProjects = [...rest.filter((p) => p.featured && p.coverImage), ...rest.filter((p) => !(p.featured && p.coverImage))].slice(0, 3);

  // Bento: the four services (client-supplied photographs, falling back to each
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

  // Full-screen hero: landscape photos only, so cover-cropping stays small.
  const isLandscape = (img: { width: number; height: number } | null) => !!img && img.width / img.height >= 1.3 && img.width / img.height <= 2;
  // Refit always leads (core business), then the brand slide, then the other services.
  const serviceSlides = services
    .filter((svc) => isLandscape(svc.heroImage))
    .map((svc) => ({ slug: svc.slug, title: svc.title, subtitle: svc.shortDescription, image: svc.heroImage, href: r.service(svc.slug), cta: t.common.discover }));
  const refitSlide = serviceSlides.filter((x) => x.slug === "retrofit-refit-services");
  const slides: Slide[] = [
    ...refitSlide,
    { title: s.tagline || h.heroTitle, subtitle: h.heroIntro, image: s.homeHeroImage, href: r.services, cta: h.ourServices },
    ...serviceSlides.filter((x) => x.slug !== "retrofit-refit-services"),
  ].map(({ title, subtitle, image, href, cta }) => ({ title, subtitle, image, href, cta }));

  const stats = [
    { Icon: Award, value: "25+", label: h.stats.experience },
    { Icon: Clock, value: "24/7", label: h.stats.availability },
    { Icon: Globe2, value: h.stats.globalValue, label: h.stats.global },
  ];

  // Service points, refit first (the core business), project management last.
  const f = h.features;
  const features: Feature[] = [
    { ...f.refit, Icon: Wrench, slug: "retrofit-refit-services" },
    { ...f.newBuild, Icon: Ship, slug: "new-construction" },
    { ...f.yachtManagement, Icon: Compass, slug: "yacht-management-service" },
    { ...f.projectManagement, Icon: ClipboardList, slug: "project-management-and-consultancy" },
  ]
    .filter((x) => services.some((svc) => svc.slug === x.slug))
    .map(({ slug, ...x }) => ({ ...x, href: r.service(slug) }));

  const approach = [
    { Icon: Coins, ...h.approach.budget },
    { Icon: ClipboardCheck, ...h.approach.supervision },
    { Icon: Headset, ...h.approach.available },
  ];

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

      <HeroSlider slides={slides} heading={h.heroHeading} label={h.slides} locale={locale} />

      {/* ── About (with stats, Greek Harmony pattern) ────────── */}
      <AboutShowcase
        id="about-title"
        label={h.aboutLabel}
        title={h.aboutTitle}
        intro={h.aboutIntro}
        features={features}
        stats={stats}
        cta={{ href: r.about, label: h.learnMore }}
      />

      {/* ── Refit track record (core business) ─────────────── */}
      <RefitRecord record={refit} locale={locale} limit={REFIT_ON_HOME} />

      {/* ── Services ─────────────────────────────────────────── */}
      <section id="services" className="bg-bone py-20" aria-labelledby="services-title">
        <div className="shell">
          <SectionHeading id="services-title" label={h.servicesLabel} title={h.servicesTitle} />
          <ServicesBento tiles={bentoTiles} locale={locale} />
          <ViewAll href={r.services}>{h.viewAllServices}</ViewAll>
        </div>
      </section>

      {/* ── Projects ─────────────────────────────────────────── */}
      {homeProjects.length ? (
        <section className="bg-white py-20" aria-labelledby="projects-title">
          <div className="shell">
            <SectionHeading id="projects-title" label={h.projectsLabel} title={h.projectsTitle} subtitle={h.projectsSubtitle} />
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {homeProjects.map((p) => (
                <li key={p.id} data-reveal>
                  <ProjectTile project={p} locale={locale} />
                </li>
              ))}
            </ul>
            <ViewAll href={r.projects}>{h.viewAllProjects}</ViewAll>
          </div>
        </section>
      ) : null}

      {/* ── Approach ─────────────────────────────────────────── */}
      <section className="bg-bone py-20" aria-labelledby="approach-title">
        <div className="shell">
          <SectionHeading id="approach-title" label={h.approachLabel} title={h.approachTitle} />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {approach.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-lg border border-neutral-100 bg-white p-8 shadow-sm" data-reveal>
                <div aria-hidden="true" className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-gold/10">
                  <Icon className="h-6 w-6 text-gold-ink" />
                </div>
                <h3 className="mb-3 text-lg font-bold text-neutral-900">{title}</h3>
                <p className="text-sm leading-relaxed text-neutral-600">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Latest news (only when articles exist) ───────────── */}
      {posts.length ? (
        <section className="bg-white py-20" aria-labelledby="news-title">
          <div className="shell">
            <SectionHeading id="news-title" label={h.newsLabel} title={h.newsTitle} subtitle={h.newsSubtitle} />
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <li key={post.id}>
                  <NewsCard
                    locale={locale}
                    href={r.post(post.slug)}
                    title={post.title}
                    excerpt={post.excerpt}
                    image={post.coverImage}
                    date={post.publishedAt}
                    category={post.category?.name}
                  />
                </li>
              ))}
            </ul>
            <ViewAll href={r.news}>{h.viewAllNews}</ViewAll>
          </div>
        </section>
      ) : null}

      <CtaBand locale={locale} phone={s.phone} />
    </>
  );
}
