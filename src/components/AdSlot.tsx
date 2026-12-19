import Script from "next/script";
import { AD_UNITS, ADS_ON, ADSENSE_PUBLISHER } from "@/lib/ads";
import AdUnit from "./AdUnit";

/** An ad spot for guide pages. Shows nothing, and loads nothing from Google, until ads are set up in src/lib/ads.ts. */
export default function AdSlot({ placement }: { placement: keyof typeof AD_UNITS }) {
  const unit = AD_UNITS[placement];
  if (!ADS_ON || !ADSENSE_PUBLISHER || !unit) return null;
  const client = `ca-${ADSENSE_PUBLISHER}`;
  return (
    <aside className={`ad-slot ad-${placement}`} aria-label="Advertisement">
      <span>Advertisement</span>
      <Script
        id="adsense"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
        strategy="afterInteractive"
        crossOrigin="anonymous"
      />
      <AdUnit client={client} unit={unit} />
    </aside>
  );
}
