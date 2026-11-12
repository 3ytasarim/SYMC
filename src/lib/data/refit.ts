import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { localize } from "@/lib/i18n/content";
import { toSiteImage, type SiteImage } from "./media";

/** Project category that holds the refits (seeded as "Refit Projects"). */
export const REFIT_CATEGORY_SLUG = "refit";

/**
 * Refit capability groups. A refit project is listed under a group when one of
 * its (English) scope items matches — so the evidence always comes from the
 * real work items entered in the admin panel, never from marketing copy.
 */
export const REFIT_CAPABILITIES = {
  paint: /paint|antifouling|awlgrip|sandblast|coating/i,
  machinery: /main engine|gen-?set|generator|pumps|propulsion|stabili[sz]er/i,
  classFlag: /special survey|flag & class|class society|load line|lightweight survey/i,
  systems: /piping|hydraulic|\bAMS\b|ECDIS|navigation|cabling|electr|valves/i,
  interior: /interior|saloon|salon|cabin|galley|furniture|entertainment|flooring|parquet|crew mess|laundry/i,
  structure: /helideck|swimming platform|lazarette|teak|exterior design|steel structure|windows|fibreglass|wheelhouse/i,
} as const;

export type RefitCapabilityKey = keyof typeof REFIT_CAPABILITIES;

export type RefitProject = {
  slug: string;
  title: string;
  yachtName: string | null;
  year: number | null;
  length: string | null;
  cover: SiteImage | null;
  /** First scope items in the visitor's language. */
  highlights: string[];
};

export type RefitRecord = {
  projects: RefitProject[];
  capabilities: { key: RefitCapabilityKey; projects: Pick<RefitProject, "slug" | "title" | "yachtName">[] }[];
};

export const getRefitRecord = cache(async (locale: Locale = DEFAULT_LOCALE): Promise<RefitRecord> => {
  const rows = await prisma.project.findMany({
    where: { publishStatus: "PUBLISHED", category: { slug: REFIT_CATEGORY_SLUG } },
    orderBy: [{ projectYear: { sort: "desc", nulls: "last" } }, { sortOrder: "asc" }],
    include: { coverImage: true },
  });

  const projects = rows.map((row) => {
    const p = localize(row, row.translations, locale, ["title", "scopeItems"] as const);
    return {
      project: {
        slug: p.slug,
        title: p.title,
        yachtName: p.yachtName,
        year: p.projectYear,
        length: p.length,
        cover: toSiteImage(p.coverImage, p.title, locale),
        highlights: p.scopeItems.filter((s) => s.trim()).slice(0, 3),
      } satisfies RefitProject,
      scopeEn: row.scopeItems,
    };
  });

  const capabilities = (Object.keys(REFIT_CAPABILITIES) as RefitCapabilityKey[])
    .map((key) => ({
      key,
      projects: projects
        .filter(({ scopeEn }) => scopeEn.some((item) => REFIT_CAPABILITIES[key].test(item)))
        .map(({ project: { slug, title, yachtName } }) => ({ slug, title, yachtName })),
    }))
    .filter((c) => c.projects.length > 0);

  return { projects: projects.map((x) => x.project), capabilities };
});
