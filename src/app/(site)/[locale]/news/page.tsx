import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard } from "@/components/site/Cards";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { getPublishedPosts } from "@/lib/data/posts";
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
  const t = getDictionary(locale).news;
  const posts = await getPublishedPosts(undefined, locale);
  return buildMetadata({
    title: t.title,
    description: t.metaDescription,
    path: routes.news,
    locale,
    image: posts[0]?.coverImage,
    // An empty listing is thin content: keep it out of the index until articles exist.
    index: posts.length > 0,
  });
}

export default async function NewsPage({ params }: Props) {
  const locale = await localeFrom(params);
  const dict = getDictionary(locale);
  const t = dict.news;
  const r = routesFor(locale);
  const [s, posts] = await Promise.all([getSiteSettings(locale), getPublishedPosts(undefined, locale)]);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.title, path: r.news },
  ];
  const ordered = [...posts.filter((p) => p.featured), ...posts.filter((p) => !p.featured)];
  const jsonLd = await pageGraph(s, {
    path: r.news,
    type: "CollectionPage",
    name: t.title,
    description: t.metaDescription,
    crumbs,
    dateModified: posts[0]?.updatedAt,
    entities: posts.length ? [itemListEntity(r.news, posts.map((p) => ({ name: p.title, path: r.post(p.slug) })))] : [],
    mainEntityId: posts.length ? ids.entity(absoluteUrl(r.news), "itemlist") : undefined,
    locale,
  });
  // "In the meantime, explore our {projects} or our {services}." with real links.
  const [before, middle, after] = t.emptyHint.split(/\{projects\}|\{services\}/);

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero locale={locale} title={t.title} eyebrow={t.eyebrow} intro={t.intro} crumbs={crumbs} />
      <section className="bg-bone py-16">
        <div className="shell">
          {!ordered.length ? (
            <div className="mx-auto max-w-xl rounded-lg border border-neutral-100 bg-white p-10 text-center shadow-sm">
              <p className="mb-3 text-xl font-black text-neutral-900">{t.empty}</p>
              <p className="text-neutral-600">
                {before}
                <Link href={r.projects} className="text-link">
                  {t.emptyProjects}
                </Link>
                {middle}
                <Link href={r.services} className="text-link">
                  {t.emptyServices}
                </Link>
                {after}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {ordered.map((post) => (
                <li key={post.id}>
                  <NewsCard
                    as="h2"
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
          )}
        </div>
      </section>
      <CtaBand locale={locale} phone={s.phone} />
    </>
  );
}
