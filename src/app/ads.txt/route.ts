import { ADSENSE_PUBLISHER } from "@/lib/ads";

// Tells ad networks who may sell ads on this site. Filled in from src/lib/ads.ts.
export function GET() {
  if (!ADSENSE_PUBLISHER) return new Response("Not found", { status: 404 });
  return new Response(`google.com, ${ADSENSE_PUBLISHER}, DIRECT, f08c47fec0942fa0\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
