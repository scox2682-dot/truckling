import type { NextConfig } from "next";
import { guides } from "./src/content/guides";
import { linkRedirects } from "./src/lib/social";

// Guides that were combined with another page: the old address keeps working.
const merged = guides.filter((g) => g.mergedInto).map((g) => ({ source: `/guides/${g.slug}`, destination: g.mergedInto!, permanent: true }));

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  redirects: async () => [...linkRedirects(), ...merged], // short links for social bios, and combined pages
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
};

export default nextConfig;
