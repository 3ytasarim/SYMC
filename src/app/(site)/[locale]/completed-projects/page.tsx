import type { Metadata } from "next";
import { Ship, Wrench } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { ProjectTabs } from "@/components/site/ProjectTabs";
import { ProjectShowcaseCard } from "@/components/site/ProjectTiles";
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
  const [s, projects, categories] = await Promise.all([getSiteSettings(locale), getPublishedProjects(locale), getProjectCategories(locale)]);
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
  const categoryIcon = (slug: string) => (/new|construction|build/.test(slug) ? Ship : Wrench);

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        locale={locale}
        title={t.title}
        eyebrow={t.eyebrow}
        intro={t.intro}
        crumbs={crumbs}
      />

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

      {categories.some((c) => c.description) ? (
        <section className="bg-bone py-16 md:py-20" aria-label={t.typesLabel}>
          <ul className="shell grid grid-cols-1 gap-6 md:grid-cols-2">
            {categories
              .filter((c) => c.description)
              .map((c) => {
                const Icon = categoryIcon(c.slug);
                return (
                  <li key={c.slug} className="rounded-[1.75rem] border border-neutral-200 bg-white p-8 shadow-sm md:p-10" data-reveal>
                    <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold-ink">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h2 className="mt-5 text-xl font-black text-neutral-900">{c.name}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">{c.description}</p>
                  </li>
                );
              })}
          </ul>
        </section>
      ) : null}

      <CtaBand locale={locale} phone={s.phone} />
    </>
  );
}
