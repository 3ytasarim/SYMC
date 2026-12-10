import { hasPublishedPosts } from "@/lib/data/posts";
import { getPublishedServices } from "@/lib/data/services";
import { getSiteSettings, telHref } from "@/lib/data/settings";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { HeaderBar, type NavItem, type Social } from "./HeaderBar";

/**
 * Menu order of the original symc.com.tr: services sit in the main row, new
 * build and refit before Completed Projects, management services after it.
 * Services not listed here (added later in the admin) go after the known ones.
 */
const SERVICES_BEFORE_PROJECTS = ["new-construction", "retrofit-refit-services"];
const SERVICES_AFTER_PROJECTS = ["project-management-and-consultancy", "yacht-management-service"];

/** "Mo-Fr 08:00-18:00" → "08:00 – 18:00" for the top bar; otherwise the free-text hours. */
function topBarHours(spec: string, text: string): string | null {
  const m = spec.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
  return m ? `${m[1]} – ${m[2]}` : text || null;
}

export async function Header({ locale }: { locale: Locale }) {
  const [s, services, hasNews] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale), hasPublishedPosts()]);
  const t = getDictionary(locale).nav;
  const r = routesFor(locale);

  const toItem = (svc: (typeof services)[number]): NavItem => ({ label: svc.title, href: r.service(svc.slug) });
  const pick = (slugs: string[]) => slugs.flatMap((slug) => services.filter((svc) => svc.slug === slug).map(toItem));
  const known = new Set([...SERVICES_BEFORE_PROJECTS, ...SERVICES_AFTER_PROJECTS]);

  const nav: NavItem[] = [
    { label: t.home, href: r.home },
    { label: t.about, href: r.about },
    ...pick(SERVICES_BEFORE_PROJECTS),
    { label: t.completedProjects, href: r.projects },
    ...pick(SERVICES_AFTER_PROJECTS),
    ...services.filter((svc) => !known.has(svc.slug)).map(toItem),
    // News only once an article is published (an empty listing looks unfinished).
    ...(hasNews ? [{ label: t.news, href: r.news }] : []),
    { label: t.contact, href: r.contact },
  ];
  const socials = [
    s.instagramUrl && { kind: "instagram", href: s.instagramUrl, label: "Instagram" },
    s.linkedinUrl && { kind: "linkedin", href: s.linkedinUrl, label: "LinkedIn" },
    s.whatsappUrl && { kind: "whatsapp", href: s.whatsappUrl, label: "WhatsApp" },
  ].filter(Boolean) as Social[];

  return (
    <HeaderBar
      locale={locale}
      homeHref={r.home}
      quoteHref={r.contact}
      nav={nav}
      phone={s.phone ? { label: s.phone, href: telHref(s.phone) } : null}
      email={s.email || null}
      hours={topBarHours(s.openingHoursSpec, s.openingHours)}
      socials={socials}
      companyName={s.companyName}
    />
  );
}
