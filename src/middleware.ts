import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

/**
 * 1. /admin — edge gate: requests without a session cookie go to the login
 *    page (the session itself is validated against the database later).
 * 2. Public site — locale routing. English is served without a prefix (the
 *    legacy symc.com.tr URLs), so unprefixed paths are rewritten internally to
 *    /en/…; /fr/… and /ru/… pass through. A visible /en/… URL is a duplicate
 *    of the unprefixed one and is permanently redirected to it.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login/" || pathname === "/admin/login";
    const response =
      isLogin || request.cookies.has(SESSION_COOKIE) ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login/", request.url));
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (/^\/(fr|ru)(\/|$)/.test(pathname)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next internals, media/brand files, feeds, SEO files and
  // any path with a file extension (icons, images, …).
  matcher: ["/((?!_next/|media/|brand/|fonts/|feed|sitemap|sitemaps/|robots\\.txt|.*\\.[a-zA-Z0-9]{2,5}$).*)"],
};
