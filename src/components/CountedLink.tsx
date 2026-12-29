"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { count, type CountEvent } from "@/lib/count";

/** A link that adds one to an anonymous tally when tapped. No cookies, nothing typed is sent. */
export default function CountedLink({ event, ...props }: ComponentProps<typeof Link> & { event: CountEvent }) {
  return <Link {...props} onClick={() => count(event)} />;
}
