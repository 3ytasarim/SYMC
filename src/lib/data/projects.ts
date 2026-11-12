import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { DEFAULT_LOCALE, LOCALE_META, type Locale } from "@/lib/i18n/config";
import { localize } from "@/lib/i18n/content";
import { getDictionary } from "@/lib/i18n/dictionary";
import { compactImages, toSiteImage, type SiteImage } from "./media";

export const projectCardInclude = {
  category: true,
  coverImage: true,
} satisfies Prisma.ProjectInclude;

type ProjectCardRow = Prisma.ProjectGetPayload<{ include: typeof projectCardInclude }>;

export type ProjectCard = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  status: "COMPLETED" | "IN_PROGRESS";
  category: { name: string; slug: string } | null;
  coverImage: SiteImage | null;
  projectYear: number | null;
  length: string | null;
  featured: boolean;
  updatedAt: Date;
};

type CategoryRow = { name: string; slug: string; description: string; translations: Prisma.JsonValue };

function localizeCategory<T extends CategoryRow>(c: T, locale: Locale): T {
  return localize(c, c.translations, locale, ["name", "description"] as const);
}

export function toProjectCard(row: ProjectCardRow, locale: Locale = DEFAULT_LOCALE): ProjectCard {
  const p = localize(row, row.translations, locale, ["title", "shortDescription"] as const);
  const category = p.category ? localizeCategory(p.category, locale) : null;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    shortDescription: p.shortDescription,
    status: p.status,
    category: category ? { name: category.name, slug: category.slug } : null,
    coverImage: toSiteImage(p.coverImage, p.title, locale),
    projectYear: p.projectYear,
    length: p.length,
    featured: p.featured,
    updatedAt: p.updatedAt,
  };
}

export type SpecRow = { label: string; value: string };

export type ProjectDetail = ProjectCard & {
  content: string;
  heroImage: SiteImage | null;
  ogImage: SiteImage | null;
  gallery: SiteImage[];
  specs: SpecRow[];
  scopeItems: string[];
  yachtName: string | null;
  location: string | null;
  completionDate: Date | null;
  services: { title: string; slug: string; shortDescription: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  robotsIndex: boolean;
  publishedAt: Date | null;
  createdAt: Date;
};

const published = { publishStatus: "PUBLISHED" } as const;
const order: Prisma.ProjectOrderByWithRelationInput[] = [{ sortOrder: "asc" }, { title: "asc" }];

export const getPublishedProjects = cache(async (locale: Locale = DEFAULT_LOCALE): Promise<ProjectCard[]> => {
  const rows = await prisma.project.findMany({ where: published, orderBy: order, include: projectCardInclude });
  return rows.map((row) => toProjectCard(row, locale));
});

export const getProjectCategories = cache(async (locale: Locale = DEFAULT_LOCALE) => {
  const rows = await prisma.projectCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return rows.map((c) => localizeCategory(c, locale));
});

function isSpecValue(v: string | null | undefined): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function parseExtraSpecs(json: Prisma.JsonValue | null): SpecRow[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((row) => {
    if (row && typeof row === "object" && !Array.isArray(row)) {
      const label = typeof row.label === "string" ? row.label.trim() : "";
      const value = typeof row.value === "string" ? row.value.trim() : "";
      return label && value ? [{ label, value }] : [];
    }
    return [];
  });
}

export const getProjectBySlug = cache(async (slug: string, locale: Locale = DEFAULT_LOCALE): Promise<ProjectDetail | null> => {
  const row = await prisma.project.findFirst({
    where: { slug, ...published },
    include: {
      ...projectCardInclude,
      heroImage: true,
      ogImage: true,
      gallery: { orderBy: { sortOrder: "asc" }, include: { media: true } },
      services: { where: published, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!row) return null;
  const p = localize(row, row.translations, locale, ["title", "shortDescription", "content", "scopeItems", "seoTitle", "seoDescription"] as const);
  const t = getDictionary(locale).specs;

  // Only real, non-empty values ever reach the page.
  const candidates: [string, string | null | undefined][] = [
    [t.yacht, p.yachtName],
    [t.type, p.yachtType],
    [t.length, p.length],
    [t.beam, p.beam],
    [t.draft, p.draft],
    [t.grossTonnage, p.grossTonnage],
    [t.shipyard, p.shipyard],
    [t.location, p.location],
    [t.year, p.projectYear ? String(p.projectYear) : null],
    [t.completed, p.completionDate ? p.completionDate.toLocaleDateString(LOCALE_META[locale].dateLocale, { month: "long", year: "numeric" }) : null],
  ];
  const specs: SpecRow[] = [
    ...candidates.filter((c): c is [string, string] => isSpecValue(c[1])).map(([label, value]) => ({ label, value: value.trim() })),
    ...parseExtraSpecs(p.technicalSpecs),
  ];

  return {
    ...toProjectCard(row, locale),
    content: p.content,
    heroImage: toSiteImage(p.heroImage, p.title, locale),
    ogImage: toSiteImage(p.ogImage, p.title, locale),
    gallery: compactImages(p.gallery.map((g) => toSiteImage(g.media, p.title, locale))),
    specs,
    scopeItems: p.scopeItems.filter((s) => s.trim().length > 0),
    yachtName: p.yachtName,
    location: p.location,
    completionDate: p.completionDate,
    services: p.services.map((s) => {
      const svc = localize(s, s.translations, locale, ["title", "shortDescription"] as const);
      return { title: svc.title, slug: svc.slug, shortDescription: svc.shortDescription };
    }),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    robotsIndex: p.robotsIndex,
    publishedAt: p.publishedAt,
    createdAt: p.createdAt,
  };
});

/** Same category first, then other projects — never the project itself. */
export async function getRelatedProjects(project: Pick<ProjectCard, "id" | "category">, limit = 3, locale: Locale = DEFAULT_LOCALE): Promise<ProjectCard[]> {
  const all = await getPublishedProjects(locale);
  const others = all.filter((p) => p.id !== project.id);
  const same = others.filter((p) => p.category?.slug && p.category.slug === project.category?.slug);
  const rest = others.filter((p) => !same.includes(p));
  return [...same, ...rest].slice(0, limit);
}
