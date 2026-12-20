"use client";

import { SignIn, useAuth, useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { clearCompany } from "@/lib/company-local";
import { SignInArea, useCompanySync } from "./CompanySync";
import NewsOptIn, { NewsBeforeSignIn } from "./NewsOptIn";
import StepDone, { useSteps } from "./StepDone";
import Tracker from "./Tracker";

type Step = { slug: string; title: string };

function Dashboard({ steps }: { steps: Step[] }) {
  const { signOut } = useClerk();
  const state = useCompanySync();
  const done = useSteps().length;
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function leave() {
    setBusy(true);
    await signOut();
    clearCompany(); // so the next person on this computer doesn't see it
  }
  async function erase() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/company", { method: "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      setBusy(false);
      setError("That didn't go through, so part of your data may still be here. Please try again.");
      return;
    }
    clearCompany();
    await signOut().catch(() => {}); // the account is already gone
    // A full reload on purpose, so nothing from the deleted account stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  if (state === "loading") return <p className="fine-muted">Getting your details…</p>;
  return (
    <>
      <p className="account-bar">
        <span role="status">{{ saving: "Saving…", saved: "Saved to your account.", error: "Couldn't reach your account. Check your connection, then reload this page." }[state]}</span>
        <button type="button" className="link-btn" disabled={busy || state === "saving"} onClick={leave}>Sign out</button>
      </p>

      <h2>Your deadlines</h2>
      <Tracker />

      <h2>Your checklist</h2>
      <p>{done} of {steps.length} steps ticked. Some steps may not apply to you.</p>
      <div className="card">
        {steps.map((s) => (
          <div key={s.slug} className="my-step">
            <StepDone slug={s.slug} label={s.title} />
            <Link href={`/start/${s.slug}`} aria-label={`Open: ${s.title}`}>Open</Link>
          </div>
        ))}
      </div>

      <h2>Emails</h2>
      <NewsOptIn />

      <h2>Your data</h2>
      <p>
        We save your USDOT number, the steps you tick and your reminder and email choices. That&apos;s it.{" "}
        <Link href="/privacy#accounts">Details on our privacy page</Link>.
      </p>
      {!asking ? (
        <button type="button" className="btn btn-danger" onClick={() => setAsking(true)}>Delete my account and data</button>
      ) : (
        <div className="notice notice-error">
          <p>
            <strong>Delete everything?</strong> This erases your account, your saved details and any email signup under
            the same email. You can&apos;t undo it.
          </p>
          <button type="button" className="btn btn-danger" disabled={busy} onClick={erase}>{busy ? "Deleting…" : "Yes, delete it all"}</button>{" "}
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setAsking(false)}>Keep my account</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </div>
      )}
    </>
  );
}

function Gate({ steps }: { steps: Step[] }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <p className="fine-muted">One second…</p>;
  if (isSignedIn) return <Dashboard steps={steps} />;
  return (
    <>
      <p>
        Sign in below to save your checklist and deadlines. No password needed. The checklist, tracker and lookup all work without an account, too.
      </p>
      <p>
        We&apos;ll email you a 6-digit code. Keep this page open and type the code here. Don&apos;t see it? Check your spam folder.
      </p>
      <NewsBeforeSignIn />
      <SignIn routing="hash" withSignUp fallbackRedirectUrl="/my-company" signUpFallbackRedirectUrl="/my-company" />
    </>
  );
}

export default function MyCompany({ steps }: { steps: Step[] }) {
  return <SignInArea><Gate steps={steps} /></SignInArea>;
}
