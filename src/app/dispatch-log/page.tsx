import { currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { after, connection } from "next/server";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { accountsOn } from "@/lib/accounts";
import { readChatStats } from "@/lib/chat/ai";
import { MONTHLY_CAP_DOLLARS } from "@/lib/chat/settings";
import { markSeen, readFeedback } from "@/lib/feedback";
import { redisConfig } from "@/lib/storage";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const instant = false; // private, and different every time

/** Only the owner, signed in with the verified address in ADMIN_EMAIL. Everyone else sees "page not found". */
async function ownerOnly() {
  await connection();
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!accountsOn || !owner || !redisConfig()) notFound();
  const email = (await currentUser())?.primaryEmailAddress;
  if (email?.verification?.status !== "verified" || email.emailAddress.toLowerCase() !== owner) notFound();
}

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Phoenix" });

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
  const [s, feedback] = await Promise.all([readChatStats(), readFeedback()]);
  const newest = feedback.messages[0]?.at;
  if (newest && newest > feedback.last) after(() => markSeen(newest));
  return (
    <>
      <PageHead title="Dispatch log" intro="Feedback and chat questions. Only you can see this page." />
      <div className="container page-body">
        <h2>Feedback</h2>
        <p><strong>{feedback.fresh} new</strong> since your last visit. {feedback.messages.length} in all.</p>
        {feedback.messages.map((m, i) => (
          <div className="card" key={i} style={{ marginBottom: 16 }}>
            {m.at > feedback.last && <span className="tag">New</span>}
            <p className="message">{m.message}</p>
            <p className="fine-muted">
              {when.format(new Date(m.at))}
              {m.role && <> · {m.role}</>}
              {m.email && <> · <a href={`mailto:${m.email}`}>{m.email}</a></>}
            </p>
          </div>
        ))}

        <h2>Ask the Dispatcher, {s.month}</h2>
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
