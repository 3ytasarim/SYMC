"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LOCALE_META, LOCALES, localizePath, splitLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

/** Small round flag per locale (inline SVG, no external requests). */
export function Flag({ locale, className = "h-4 w-4" }: { locale: Locale; className?: string }) {
  const common = { className: `${className} shrink-0 overflow-hidden rounded-full ring-1 ring-black/10`, viewBox: "0 0 24 24", "aria-hidden": true } as const;
  if (locale === "fr")
    return (
      <svg {...common}>
        <rect width="8" height="24" fill="#0055A4" />
        <rect x="8" width="8" height="24" fill="#fff" />
        <rect x="16" width="8" height="24" fill="#EF4135" />
      </svg>
    );
  if (locale === "ru")
    return (
      <svg {...common}>
        <rect width="24" height="8" fill="#fff" />
        <rect y="8" width="24" height="8" fill="#0039A6" />
        <rect y="16" width="24" height="8" fill="#D52B1E" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0l24 24M24 0L0 24" stroke="#fff" strokeWidth="5" />
      <path d="M0 0l24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2" />
      <path d="M12 0v24M0 12h24" stroke="#fff" strokeWidth="7" />
      <path d="M12 0v24M0 12h24" stroke="#C8102E" strokeWidth="4" />
    </svg>
  );
}

function useAlternates() {
  const pathname = usePathname() || "/";
  const { path } = splitLocale(pathname);
  return (target: Locale) => localizePath(target, path);
}

/**
 * Language bar. `variant="menu"` is the desktop dropdown in the main nav,
 * `variant="inline"` the full-width row in the mobile menu. Links keep the
 * current page (same path in the other language) and are real <a> elements.
 */
export function LanguageSwitcher({ locale, variant = "menu" }: { locale: Locale; variant?: "menu" | "inline" }) {
  const hrefFor = useAlternates();
  const t = getDictionary(locale).nav;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <nav aria-label={t.language}>
        <ul className="grid grid-cols-3 gap-2">
          {LOCALES.map((l) => (
            <li key={l}>
              <Link
                href={hrefFor(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === locale ? "true" : undefined}
                className={`flex min-h-11 items-center justify-center gap-2 rounded-md border px-2 text-sm font-bold transition-colors ${
                  l === locale ? "border-gold bg-gold-50 text-gold-ink" : "border-neutral-200 text-neutral-700 hover:border-gold"
                }`}
              >
                <Flag locale={l} />
                {LOCALE_META[l].short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${t.language}: ${LOCALE_META[locale].label}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-sm font-bold text-neutral-700 transition-colors hover:border-gold hover:text-gold-ink"
      >
        <Globe aria-hidden="true" className="h-4 w-4 text-gold-ink" />
        {LOCALE_META[locale].short}
        <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <ul hidden={!open} className="absolute right-0 top-full z-50 mt-2 w-44 rounded-lg border border-neutral-100 bg-white py-1.5 shadow-xl">
        {LOCALES.map((l) => (
          <li key={l}>
            <Link
              href={hrefFor(l)}
              hrefLang={l}
              lang={l}
              aria-current={l === locale ? "true" : undefined}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors hover:bg-gold-50 ${l === locale ? "font-bold text-gold-ink" : "text-neutral-700"}`}
            >
              <Flag locale={l} />
              <span className="flex-1">{LOCALE_META[l].label}</span>
              {l === locale ? <Check aria-hidden="true" className="h-4 w-4" /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
