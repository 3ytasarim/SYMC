"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { VELARIS_COLORS } from "./palette";
import { Velaris } from "./Velaris";

/** not-found pages receive no params, so the locale is read from the URL segment. */
export function NotFoundContent() {
  const params = useParams<{ locale?: string }>();
  const locale = isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getDictionary(locale);
  const r = routesFor(locale);
  return (
    <section className="on-dark text-white">
      <Velaris colors={VELARIS_COLORS}>
        <div aria-hidden="true" className="absolute inset-0 -z-[5] bg-black/35" />
        <div className="shell relative py-24 text-center md:py-32">
          <p className="eyebrow mb-3 text-gold">{t.notFound.label}</p>
          <h1 className="display-1 mx-auto mb-4 max-w-2xl text-balance">{t.notFound.title}</h1>
          <p className="mx-auto mb-10 max-w-xl text-lg text-white/80">{t.notFound.text}</p>
          <ul className="flex flex-wrap justify-center gap-4">
            <li><Link href={r.home} className="btn-solid">{t.nav.home}</Link></li>
            <li><Link href={r.services} className="btn-light">{t.nav.services}</Link></li>
            <li><Link href={r.projects} className="btn-light">{t.notFound.completedProjects}</Link></li>
            <li><Link href={r.contact} className="btn-light">{t.nav.contact}</Link></li>
          </ul>
        </div>
      </Velaris>
    </section>
  );
}
