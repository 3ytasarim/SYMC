import path from "node:path";
import type { NextConfig } from "next";
import { legacyRedirects } from "./src/lib/redirects/legacy";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // No Next.js dev badge on previews shared with the client (never shown in production anyway).
  devIndicators: false,
  // Legacy symc.com.tr URLs all end with "/" — keep that URL shape so every
  // indexed URL keeps resolving 1:1 without an extra redirect hop.
  trailingSlash: true,
  poweredByHeader: false,
  // Pin file tracing to this project: without it the tracer can wander into the
  // Windows user profile (protected junctions such as "Application Data" → EPERM).
  outputFileTracingRoot: path.join(__dirname),
  // Render metadata in <head> before any streamed content for EVERY user agent
  // (no bot-only rendering path → identical HTML for browsers and crawlers).
  htmlLimitedBots: /.*/,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [96, 160, 256, 384, 480],
    qualities: [70, 75, 80],
    localPatterns: [
      { pathname: "/media/**", search: "" },
      { pathname: "/brand/**", search: "" },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    serverActions: { bodySizeLimit: "20mb" },
    // The site has one root layout per locale (+ the admin root layout), so the
    // catch-all 404 for unmatched paths needs its own document: app/global-not-found.tsx.
    globalNotFound: true,
  },
  async redirects() {
    return legacyRedirects.map((r) => ({ ...r, statusCode: 301 as const }));
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
