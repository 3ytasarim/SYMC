import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { SimpleBanner } from "@/components/site/SimpleBanner";
import { ProjectTabs } from "@/components/site/ProjectTabs";
import { ProjectShowcaseCard } from "@/components/site/ProjectTiles";
import { getImageByKey } from "@/lib/data/media-lookup";
import { PROJECTS_BANNER_KEY } from "@/lib/data/page-images";
import { getProjectCategories, getPublishedProjects } from "@/lib/data/projects";
import { getSiteSettings } from "@/lib/data/settings";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { ids, itemListEntity, pageGraph } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, routes, routesFor } from "@/lib/seo/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeFrom(params);
  const t = getDictionary(locale).projects;
  const projects = await getPublishedProjects(locale);
  // Share image: the sharpest featured project photograph.
  const lead =
    projects
      .filter((p) => p.featured && p.coverImage)
      .map((p) => p.coverImage!)
      .sort((a, b) => b.width - a.width)[0] ?? null;
  return buildMetadata({ title: t.metaTitle, description: t.metaDescription, path: routes.projects, locale, image: lead });
}

export default async function ProjectsPage({ params }: Props) {
  const locale = await localeFrom(params);
  const dict = getDictionary(locale);
  const t = dict.projects;
  const r = routesFor(locale);
  const [s, projects, categories, banner] = await Promise.all([
    getSiteSettings(locale),
    getPublishedProjects(locale),
    getProjectCategories(locale),
    getImageByKey(PROJECTS_BANNER_KEY, locale),
  ]);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.title, path: r.projects },
  ];
  const tabs = [
    ...categories.map((c) => ({ key: c.slug, label: c.name, count: projects.filter((p) => p.category?.slug === c.slug).length })).filter((x) => x.count),
    ...(projects.some((p) => !p.category) ? [{ key: "other", label: t.other, count: projects.filter((p) => !p.category).length }] : []),
  ];
  const lastModified = projects.reduce<Date | null>((max, x) => (!max || x.updatedAt > max ? x.updatedAt : max), null);
  const jsonLd = await pageGraph(s, {
    path: r.projects,
    type: "CollectionPage",
    name: t.title,
    description: t.metaDescription,
    crumbs,
    dateModified: lastModified,
    entities: [itemListEntity(r.projects, projects.map((p) => ({ name: p.title, path: r.project(p.slug) })))],
    mainEntityId: ids.entity(absoluteUrl(r.projects), "itemlist"),
    locale,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <SimpleBanner
        image={banner}
        locale={locale}
        title={t.title}
        eyebrow={t.eyebrow}
        intro={t.intro}
        crumbs={crumbs}
        heightVw={45}
        position="object-[45%_100%]"
      />

      {/* As on the original page: "Who we are…" right under the banner, text kept word for word. */}
      <section className="bg-white" aria-labelledby="who-title">
        <div className="mx-auto flex min-h-[400px] w-full max-w-[1700px] items-center px-[15px] md:min-h-[683px]">
          <div className="mx-auto w-full pl-4 pt-[30px] lg:w-[83.33%]">
            <h2 id="who-title" className="text-[2.25rem] font-bold leading-[1.15] text-gold sm:text-[2.8rem]">
              {t.whoTitle}
            </h2>
            <p className="mt-5 text-base leading-[1.6] text-[#777] sm:text-[1.2rem]">
              {t.whoLines.map((line, i) => (
                <span key={i}>
                  {i > 0 ? <br className="hidden sm:inline" /> : null}
                  {i > 0 ? " " : null}
                  {line}
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>

      <section id="projects" className="scroll-mt-24 bg-white py-16 md:py-24" aria-labelledby="projects-title">
        <div className="shell">
          <h2 id="projects-title" className="sr-only">
            {t.listLabel}
          </h2>
          <ProjectTabs
            tabs={tabs}
            allLabel={t.all}
            filterLabel={t.filter}
            items={projects.map((p) => ({ id: p.id, cat: p.category?.slug ?? "other", node: <ProjectShowcaseCard project={p} locale={locale} /> }))}
          />
        </div>
      </section>

    </>
  );
}
