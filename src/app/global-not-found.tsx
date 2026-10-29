import type { Metadata } from "next";
import Link from "next/link";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { carlito, lato } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Page not found – SYMC YACHT", robots: NOINDEX_ROBOTS };

/**
 * 404 for URLs that match no route at all (e.g. unknown file paths). The site
 * has one root layout per locale plus the admin root layout, so this page
 * renders its own document. Localised site 404s use (site)/[locale]/not-found.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${lato.variable} ${carlito.variable}`}>
      <body className="flex min-h-screen items-center justify-center bg-deep px-6 text-center text-white">
        <main>
          <p className="eyebrow mb-3 text-gold">Error 404</p>
          <h1 className="display-1 mb-4">This page has sailed.</h1>
          <p className="mx-auto mb-10 max-w-xl text-lg text-white/80">The page you are looking for does not exist or is no longer available.</p>
          <Link href="/" className="btn-solid">
            SYMC YACHT
          </Link>
        </main>
      </body>
    </html>
  );
}
