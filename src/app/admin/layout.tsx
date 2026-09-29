import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { SITE_ORIGIN } from "@/lib/seo/site";
import { lato } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: "SYMC Admin", template: "%s · SYMC Admin" },
  robots: NOINDEX_ROBOTS,
};

export const dynamic = "force-dynamic";

/** Root layout of the admin (separate from the per-locale site root layouts). */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={lato.variable}>
      <body>
        <div className="min-h-screen bg-[#f3f5f6] text-ink">{children}</div>
      </body>
    </html>
  );
}
