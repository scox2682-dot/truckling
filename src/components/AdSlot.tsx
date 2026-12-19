import { ADS_ON } from "@/lib/ads";

/** A reserved ad spot. Renders nothing unless ADS_ON is true in src/lib/ads.ts. */
export default function AdSlot({ placement }: { placement: "header" | "article" | "sidebar" }) {
  if (!ADS_ON) return null;
  return (
    <aside className={`ad-slot ad-${placement}`} aria-label="Advertisement">
      <span>Advertisement</span>
    </aside>
  );
}
