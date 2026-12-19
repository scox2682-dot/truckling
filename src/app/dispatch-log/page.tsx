import { currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { accountsOn } from "@/lib/accounts";
import { readChatStats } from "@/lib/chat/ai";
import { MONTHLY_CAP_DOLLARS } from "@/lib/chat/settings";
import { redisConfig } from "@/lib/storage";

export const metadata: Metadata = { title: "Dispatch log", robots: { index: false, follow: false } };
export const instant = false; // private, and different every time

/** Only the owner, signed in with the verified address in ADMIN_EMAIL. Everyone else sees "page not found". */
async function ownerOnly() {
  await connection();
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!accountsOn || !owner || !redisConfig()) notFound();
  const email = (await currentUser())?.primaryEmailAddress;
  if (email?.verification?.status !== "verified" || email.emailAddress.toLowerCase() !== owner) notFound();
}

const Questions = ({ rows, empty }: { rows: { question: string; count: number }[]; empty: string }) =>
  rows.length ? (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Question</th><th>Times asked</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.question}><td>{r.question}</td><td>{r.count}</td></tr>)}</tbody>
      </table>
    </div>
  ) : (
    <p className="fine-muted">{empty}</p>
  );

export default async function DispatchLog() {
  await ownerOnly();
  const s = await readChatStats();
  return (
    <>
      <PageHead title="Dispatch log" intro={`Ask the Dispatcher, ${s.month}. Only you can see this page.`} />
      <div className="container page-body">
        <dl className="facts card">
          <div><dt>Questions this month</dt><dd>{s.total}</dd></div>
          <div><dt>AI cost so far</dt><dd>${s.dollars.toFixed(2)} of ${MONTHLY_CAP_DOLLARS}</dd></div>
        </dl>
        <h2>Write these next</h2>
        <p>Questions we had no page for.</p>
        <Questions rows={s.missed} empty="Nothing missed yet." />
        <h2>Top questions</h2>
        <Questions rows={s.top} empty="No questions yet this month." />
        <h2>Latest AI costs</h2>
        {s.costs.length ? (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Day</th><th>Model</th><th>Cost</th></tr></thead>
              <tbody>{s.costs.map((c, i) => <tr key={i}><td>{c.day}</td><td>{c.model}</td><td>${c.dollars.toFixed(5)}</td></tr>)}</tbody>
            </table>
          </div>
        ) : (
          <p className="fine-muted">No AI answers yet.</p>
        )}
      </div>
    </>
  );
}
