import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { localize } from "@/lib/i18n/content";
import { toSiteImage, type SiteImage } from "./media";
import { projectCardInclude, toProjectCard, type ProjectCard } from "./projects";

export type PostCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: SiteImage | null;
  category: { name: string; slug: string } | null;
  authorName: string | null;
  publishedAt: Date;
  updatedAt: Date;
  featured: boolean;
};

export type PostDetail = PostCard & {
  content: string;
  ogImage: SiteImage | null;
  canonicalUrl: string | null;
  robotsIndex: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  relatedProjects: ProjectCard[];
  relatedServices: { title: string; slug: string; shortDescription: string }[];
};

/** Published = status PUBLISHED and a publication date that is not in the future. */
function publishedWhere(): Prisma.BlogPostWhereInput {
  return { publishStatus: "PUBLISHED", publishedAt: { lte: new Date() } };
}

const cardInclude = { coverImage: true, category: true } satisfies Prisma.BlogPostInclude;
type CardRow = Prisma.BlogPostGetPayload<{ include: typeof cardInclude }>;

function toPostCard(row: CardRow, locale: Locale): PostCard {
  const p = localize(row, row.translations, locale, ["title", "excerpt"] as const);
  const category = p.category ? localize(p.category, p.category.translations, locale, ["name"] as const) : null;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    coverImage: toSiteImage(p.coverImage, p.title, locale),
    category: category ? { name: category.name, slug: category.slug } : null,
    authorName: p.authorName,
    publishedAt: p.publishedAt ?? p.createdAt,
    updatedAt: p.updatedAt,
    featured: p.featured,
  };
}

export const getPublishedPosts = cache(async (limit?: number, locale: Locale = DEFAULT_LOCALE): Promise<PostCard[]> => {
  const rows = await prisma.blogPost.findMany({
    where: publishedWhere(),
    orderBy: [{ publishedAt: "desc" }],
    include: cardInclude,
    ...(limit ? { take: limit } : {}),
  });
  return rows.map((row) => toPostCard(row, locale));
});

/** Whether any article is published (the News link is hidden until one is). */
export const hasPublishedPosts = cache(async (): Promise<boolean> => (await prisma.blogPost.count({ where: publishedWhere() })) > 0);

export const getPostBySlug = cache(async (slug: string, locale: Locale = DEFAULT_LOCALE): Promise<PostDetail | null> => {
  const row = await prisma.blogPost.findFirst({
    where: { slug, ...publishedWhere() },
    include: {
      ...cardInclude,
      ogImage: true,
      relatedProjects: { where: { publishStatus: "PUBLISHED" }, include: projectCardInclude },
      relatedServices: { where: { publishStatus: "PUBLISHED" }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!row) return null;
  const p = localize(row, row.translations, locale, ["content", "seoTitle", "seoDescription"] as const);
  return {
    ...toPostCard(row, locale),
    content: p.content,
    ogImage: toSiteImage(p.ogImage, p.title, locale),
    canonicalUrl: p.canonicalUrl,
    robotsIndex: p.robotsIndex,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    relatedProjects: p.relatedProjects.map((pr) => toProjectCard(pr, locale)),
    relatedServices: p.relatedServices.map((s) => {
      const svc = localize(s, s.translations, locale, ["title", "shortDescription"] as const);
      return { title: svc.title, slug: svc.slug, shortDescription: svc.shortDescription };
    }),
  };
});
