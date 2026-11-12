import { hasPublishedPosts } from "@/lib/data/posts";
import { getPublishedServices } from "@/lib/data/services";
import { getSiteSettings, telHref } from "@/lib/data/settings";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { HeaderBar, type NavItem, type Social } from "./HeaderBar";

export async function Header({ locale }: { locale: Locale }) {
  const [s, services, hasNews] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale), hasPublishedPosts()]);
  const t = getDictionary(locale).nav;
  const r = routesFor(locale);
  const navLeft: NavItem[] = [
    { label: t.home, href: r.home },
    { label: t.about, href: r.about },
    { label: t.projects, href: r.projects },
  ];
  const navRight: NavItem[] = [
    // News only once an article is published (an empty listing looks unfinished).
    ...(hasNews ? [{ label: t.news, href: r.news }] : []),
    { label: t.contact, href: r.contact },
  ];
  // Services in their admin sort order (refit first, project management last).
  const serviceItems: NavItem[] = services.map((svc) => ({ label: svc.title, href: r.service(svc.slug) }));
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
      navLeft={navLeft}
      navRight={navRight}
      services={serviceItems}
      phone={s.phone ? { label: s.phone, href: telHref(s.phone) } : null}
      email={s.email || null}
      socials={socials}
      companyName={s.companyName}
    />
  );
}
