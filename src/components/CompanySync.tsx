"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { useEffect, useState, type ReactNode } from "react";
import { cleanCompany, mergeCompany } from "@/lib/company";
import { CHANGED, linkAccount, linkedAccount, readCompany, unlinkAccount, writeCompany } from "@/lib/company-local";

export type SaveState = "loading" | "saved" | "saving" | "error";

/** Keeps this browser and the signed-in visitor's account matching. */
export function useCompanySync(): SaveState {
  const { isLoaded, userId } = useAuth();
  const [state, setState] = useState<SaveState>("loading");

  useEffect(() => {
    if (!isLoaded) return;
    if (!userId) {
      unlinkAccount();
      return;
    }
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let saved = ""; // what the account holds, as far as we know
    let ready = false;

    const save = async (leaving = false) => {
      clearTimeout(timer);
      timer = undefined;
      const body = JSON.stringify(readCompany());
      if (stopped || !ready || body === saved) return setState("saved");
      setState("saving");
      try {
        const res = await fetch("/api/company", { method: "PUT", headers: { "Content-Type": "application/json" }, body, keepalive: leaving });
        if (!res.ok) throw new Error();
        saved = body;
        if (!stopped) setState("saved");
      } catch {
        if (!stopped) setState("error");
      }
    };
    const load = async () => {
      if (timer) return; // a change is waiting to be saved; don't overwrite it
      try {
        const res = await fetch("/api/company", { cache: "no-store" });
        if (!res.ok) throw new Error();
        const { company } = await res.json();
        if (stopped || timer) return;
        const account = company ? cleanCompany(company) : null;
        const linked = linkedAccount();
        const local = readCompany();
        // Same account as before: the account is the truth. New link: combine. Someone else's browser data: ignore it.
        const next = linked === userId ? (account ?? local) : linked ? (account ?? cleanCompany({})) : account ? mergeCompany(local, account) : local;
        saved = account ? JSON.stringify(account) : "";
        linkAccount(userId);
        writeCompany(next);
        ready = true;
        await save();
      } catch {
        if (!stopped) setState("error");
      }
    };
    const changed = () => {
      if (!ready || JSON.stringify(readCompany()) === saved) return;
      clearTimeout(timer);
      timer = setTimeout(save, 700);
      setState("saving");
    };
    const visible = () => (document.visibilityState === "visible" ? load() : timer && save(true));

    load();
    window.addEventListener(CHANGED, changed);
    document.addEventListener("visibilitychange", visible);
    return () => {
      if (timer) save(true); // moving to another page with a change still waiting
      stopped = true;
      window.removeEventListener(CHANGED, changed);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [isLoaded, userId]);

  return state;
}

function Sync() {
  useCompanySync();
  return null;
}

export function SignInArea({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider
      afterSignOutUrl="/my-company"
      telemetry={false}
      appearance={{ variables: { colorPrimary: "#0F5E63", fontFamily: "inherit", borderRadius: "12px" } }}
    >
      {children}
    </ClerkProvider>
  );
}

export default function CompanySync() {
  return <SignInArea><Sync /></SignInArea>;
}
