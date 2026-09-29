import { getPublishedServices } from "@/lib/data/services";
import { getSiteSettings, telHref } from "@/lib/data/settings";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { HeaderBar, type NavItem, type Social } from "./HeaderBar";

export async function Header({ locale }: { locale: Locale }) {
  const [s, services] = await Promise.all([getSiteSettings(locale), getPublishedServices(locale)]);
  const t = getDictionary(locale).nav;
  const r = routesFor(locale);
  const navLeft: NavItem[] = [
    { label: t.home, href: r.home },
    { label: t.about, href: r.about },
    {
      label: t.services,
      href: r.services,
      children: services.map((svc) => ({ label: svc.title, href: r.service(svc.slug) })),
    },
  ];
  const navRight: NavItem[] = [
    { label: t.projects, href: r.projects },
    { label: t.news, href: r.news },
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
      navLeft={navLeft}
      navRight={navRight}
      phone={s.phone ? { label: s.phone, href: telHref(s.phone) } : null}
      email={s.email || null}
      socials={socials}
      companyName={s.companyName}
    />
  );
}
