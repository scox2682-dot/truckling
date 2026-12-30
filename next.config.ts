import type { NextConfig } from "next";
import { guides } from "./src/content/guides";
import { linkRedirects } from "./src/lib/social";

// Guides that were combined with another page: the old address keeps working.
const merged = guides.filter((g) => g.mergedInto).map((g) => ({ source: `/guides/${g.slug}`, destination: g.mergedInto!, permanent: true }));

// Content security policy: which outside places a page may load from or talk to.
// Scripts written into the page stay allowed ('unsafe-inline'): blocking them would mean building every page on
// each visit. Anything new that loads from another site (ads, a chat tool, an embed) has to be added here.
const dev = process.env.NODE_ENV === "development";
const signIn = "https://clerk.trucklinghq.com" + (dev ? " https://*.clerk.accounts.dev" : "");
// The sign-in service loads its own bot check from here.
const signInCheck = "https://*.protect.clerk.com";
const google = "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";
const contentPolicy = [
  "default-src 'self'",
  // wasm: unpacks the 3D truck
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com ${signIn} ${signInCheck} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://img.clerk.com ${google}`,
  "font-src 'self' data:",
  `connect-src 'self' data: blob: ${google} ${signIn} ${signInCheck} https://clerk-telemetry.com${dev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com https://*.protect.clerk.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  redirects: async () => [...linkRedirects(), ...merged], // short links for social bios, and combined pages
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: contentPolicy },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
};

export default nextConfig;
