import Image from "next/image";
import { site } from "@/lib/site";

export type Pose = keyof typeof site.mascots;

// Every mascot on the site goes through this component. Art and sizes live in src/lib/site.ts.
// `size` is the height in pixels; width follows the artwork's shape.
export default function Mascot({
  pose = "badge",
  size = 120,
  className,
  decorative = false,
}: {
  pose?: Pose;
  size?: number;
  className?: string;
  decorative?: boolean;
}) {
  const m = site.mascots[pose];
  return (
    <Image
      src={m.src}
      alt={decorative ? "" : m.alt}
      width={Math.round((m.w / m.h) * size)}
      height={size}
      className={className}
      priority={size > 150}
    />
  );
}
