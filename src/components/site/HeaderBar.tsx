"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Clock, Mail, Menu, Phone, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionary";
import { InstagramIcon, LinkedinIcon, WhatsappIcon } from "./Icons";
import { LanguageSwitcher } from "./LanguageSwitcher";

export type NavItem = { label: string; href: string };
export type Social = { kind: "instagram" | "linkedin" | "whatsapp"; href: string; label: string };

type Props = {
  locale: Locale;
  homeHref: string;
  quoteHref: string;
  /** One row, in the order of the original site (services included). */
  nav: NavItem[];
  phone: { label: string; href: string } | null;
  email: string | null;
  /** Working hours for the top bar, e.g. "08:00 – 18:00". */
  hours: string | null;
  socials: Social[];
  companyName: string;
};

const socialIcon = { instagram: InstagramIcon, linkedin: LinkedinIcon, whatsapp: WhatsappIcon } as const;

export function HeaderBar({ locale, homeHref, quoteHref, nav, phone, email, hours, socials, companyName }: Props) {
  const pathname = usePathname() || "/";
  const t = getDictionary(locale);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Desktop homepage: the logo sits inside the hero photo, so the menu row is slim and
  // photo + projects ticker fit the first screen. The logo returns to the bar once scrolled.
  const isHome = pathname === homeHref;
  const logoInHero = isHome && !scrolled;

  const isActive = (href: string) => (href === homeHref ? pathname === homeHref : pathname.startsWith(href));

  return (
    <>
      {/* Top bar (gold, as on symc.com.tr) */}
      <div className="hidden bg-gold text-sm font-bold text-ink md:block">
        <div className="shell flex xl:max-w-[1400px] 2xl:max-w-[1600px] items-center justify-between gap-4 py-2">
          <div className="flex min-w-0 items-center divide-x divide-ink/25">
            {email ? (
              <a href={`mailto:${email}`} title={email} className="flex items-center gap-1.5 pr-4 uppercase transition-opacity hover:opacity-70">
                <Mail aria-hidden="true" className="h-4 w-4" />
                <span>{t.contact.email}</span>
              </a>
            ) : null}
            {hours ? (
              <p className="flex items-center gap-1.5 px-4">
                <Clock aria-hidden="true" className="h-4 w-4" />
                <span className="sr-only">{t.contact.hours}: </span>
                <span>{hours}</span>
              </p>
            ) : null}
            {phone ? (
              <a href={phone.href} className="flex items-center gap-1.5 pl-4 transition-opacity hover:opacity-70">
                <Phone aria-hidden="true" className="h-4 w-4" />
                <span>{phone.label}</span>
              </a>
            ) : null}
          </div>
          <div className="flex items-center gap-4">
            {socials.length ? (
              <ul className="flex items-center gap-3">
                {socials.map((s) => {
                  const Icon = socialIcon[s.kind];
                  return (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={fill(t.nav.onSocial, { company: companyName, network: s.label })}
                        className="flex h-7 w-7 items-center justify-center transition-opacity hover:opacity-70"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <header className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? "shadow-md" : ""}`}>
        <div className="shell xl:max-w-[1400px] 2xl:max-w-[1600px]">
          <div
            className={`flex h-28 items-center justify-between gap-5 lg:h-44 ${isHome ? "min-[1340px]:!h-20" : ""} ${logoInHero ? "min-[1340px]:justify-end" : ""}`}
          >
            <Link
              href={homeHref}
              className={`block shrink-0 ${logoInHero ? "min-[1340px]:hidden" : ""}`}
              aria-label={fill(t.nav.homeLabel, { company: companyName })}
            >
              <Image
                src="/brand/symc-logo.png"
                alt=""
                width={1200}
                height={1075}
                priority
                sizes="(min-width: 1024px) 180px, 108px"
                className={`h-24 w-auto lg:h-40 ${isHome ? "min-[1340px]:!h-16" : ""}`}
              />
            </Link>

            {/* Desktop: one plain row as on symc.com.tr, gold bar above the current page. */}
            <div className="hidden min-w-0 items-center gap-5 min-[1340px]:flex">
              <nav aria-label={t.nav.main}>
                <ul className="flex items-center gap-x-4 2xl:gap-x-6">
                  {nav.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`nav-link block whitespace-nowrap py-3 text-[14px] font-bold transition-colors min-[1700px]:text-[15px] ${
                          isActive(item.href) ? "text-neutral-900" : "text-neutral-500 hover:text-neutral-900"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <LanguageSwitcher locale={locale} />
            </div>

            <div className="flex items-center gap-2 min-[1340px]:hidden">
              <LanguageSwitcher locale={locale} />
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center text-neutral-700"
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation: rendered in the server HTML (real links), revealed by the button. */}
        <div id={panelId} hidden={!open} className="border-t border-neutral-100 bg-white shadow-lg min-[1340px]:hidden">
          <nav aria-label={t.nav.mobile} className="shell max-h-[calc(100svh-6rem)] overflow-y-auto py-4">
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`block rounded-md px-3 py-3 text-[15px] font-bold transition-colors ${
                      isActive(item.href) ? "bg-gold-50 text-gold-ink" : "text-neutral-700 hover:bg-gold-50 hover:text-gold-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={quoteHref} className="btn-solid mt-4 w-full">
              {t.nav.refitQuote}
            </Link>
            <div className="mt-4 border-t border-neutral-100 pt-4">
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-neutral-500">{t.nav.language}</p>
              <LanguageSwitcher locale={locale} variant="inline" />
            </div>
            {phone || email ? (
              <div className="mt-4 flex flex-col gap-3 border-t border-neutral-100 pt-4 text-sm text-neutral-600">
                {phone ? (
                  <a href={phone.href} className="flex items-center gap-2 hover:text-gold-ink">
                    <Phone aria-hidden="true" className="h-4 w-4" /> {phone.label}
                  </a>
                ) : null}
                {email ? (
                  <a href={`mailto:${email}`} className="flex items-center gap-2 break-all hover:text-gold-ink">
                    <Mail aria-hidden="true" className="h-4 w-4 shrink-0" /> {email}
                  </a>
                ) : null}
              </div>
            ) : null}
          </nav>
        </div>
      </header>
    </>
  );
}
