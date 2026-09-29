import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { telHref } from "@/lib/data/settings";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { routesFor } from "@/lib/seo/site";
import { VELARIS_COLORS } from "./palette";
import { Velaris } from "./Velaris";

type Props = {
  locale: Locale;
  phone?: string;
  title?: string;
  text?: string;
};

/**
 * Closing call to action on an animated gold/charcoal Velaris background.
 * The rounded footer overlaps its bottom edge (globals.css). Copy from the
 * original SYMC homepage.
 */
export function CtaBand({ locale, phone, title, text }: Props) {
  const t = getDictionary(locale);
  return (
    <section aria-labelledby="cta-title" data-cta-band className="on-dark text-white">
      <Velaris colors={VELARIS_COLORS} className="pb-24 pt-24 md:pb-28 md:pt-28">
        {/* keeps text contrast even where the gold highlight passes behind it */}
        <div aria-hidden="true" className="absolute inset-0 -z-[5] bg-black/30" />
        <div className="shell relative text-center">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-gold backdrop-blur">
            {t.cta.label}
          </span>
          <h2 id="cta-title" className="mx-auto mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            {title ?? t.cta.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">{text ?? t.cta.text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href={routesFor(locale).contact} className="btn-solid group h-12 px-8">
              {t.common.contactSymc}
              <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            {phone ? (
              <a href={telHref(phone)} className="btn-light h-12 px-8 backdrop-blur">
                <Phone aria-hidden="true" className="h-4 w-4" />
                {phone}
              </a>
            ) : null}
          </div>
        </div>
      </Velaris>
    </section>
  );
}
