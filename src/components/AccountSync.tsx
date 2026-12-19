"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { SYNCED, signedInHere } from "@/lib/company-local";

const CompanySync = dynamic(() => import("./CompanySync"), { ssr: false });
const subscribe = (fn: () => void) => {
  window.addEventListener(SYNCED, fn);
  return () => window.removeEventListener(SYNCED, fn);
};

/** Loads the sign-in code only in browsers where someone has signed in. Everyone else downloads nothing extra. */
export default function AccountSync() {
  const on = useSyncExternalStore(subscribe, signedInHere, () => false);
  const path = usePathname();
  return on && !path.startsWith("/my-company") ? <CompanySync /> : null;
}
