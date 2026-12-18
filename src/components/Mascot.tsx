import Image from "next/image";
import { site } from "@/lib/site";

// Every mascot on the site goes through this component, so swapping the art
// only means changing site.mascot.src in src/lib/site.ts.
export default function Mascot({ size = 120, className }: { size?: number; className?: string }) {
  return (
    <Image
      src={site.mascot.src}
      alt={site.mascot.alt}
      width={size}
      height={size}
      className={className}
      priority={size > 100}
    />
  );
}
