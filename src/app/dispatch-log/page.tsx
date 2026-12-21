import type { Metadata } from "next";
import { after } from "next/server";
import PageHead from "@/components/PageHead";
import TestReminder from "@/components/TestReminder";
import { readChatStats } from "@/lib/chat/ai";
import { MONTHLY_CAP_DOLLARS } from "@/lib/chat/settings";
import { markSeen, readFeedback } from "@/lib/feedback";
import { mailReady, remindersOn } from "@/lib/mail";
import { ownerOnly } from "@/lib/owner";
import { sourceSummary, TIER_LABEL, URGENCY } from "@/lib/quote";
import { markQuotesSeen, quoteMailReady, readQuotes } from "@/lib/quote-store";
import { redis } from "@/lib/storage";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const instant = false; // private, and different every time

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
  const [s, feedback, subscribers, news, quotes] = await Promise.all([readChatStats(), readFeedback(), redis(["HLEN", "truckling:subscribers"]), redis(["HLEN", "truckling:news"]), readQuotes()]);
  const newest = feedback.messages[0]?.at;
  if (newest && newest > feedback.last) after(() => markSeen(newest));
  const newestQuote = quotes.newest;
  if (newestQuote && newestQuote > quotes.last) after(() => markQuotesSeen(newestQuote));
  return (
    <>
      <PageHead title="Dispatch log" intro="Turbo quotes, feedback, reminder emails and chat questions. Only you can see this page." />
      <div className="container page-body">
        <h2 id="quotes">Turbo quote requests</h2>
        <p>
          <strong>{quotes.fresh} new</strong> since your last visit. {quotes.total} in all.{" "}
          {quoteMailReady() ? "Each one is also emailed to you." : "Email isn't connected, so check here."} Hot ones are listed first.
        </p>
        {quotes.quotes.map((q, i) => (
          <div className="card" key={i} style={{ marginBottom: 16 }}>
            {q.at > quotes.last && <span className="tag">New</span>}
            <h3 style={{ marginTop: 0 }}>{TIER_LABEL[q.tier ?? "warm"]} · {q.name}: {q.engine}</h3>
            <p>
              {q.phone && <><a href={`tel:${q.phone}`}>{q.phone}</a> · </>}
              {q.email && <><a href={`mailto:${q.email}`}>{q.email}</a> · </>}
              {q.quantity} × {q.partNumber ? <>part {q.partNumber}</> : "no part number"} · ships to {q.state} {q.zip}
            </p>
            {q.urgency && <p><strong>{URGENCY[q.urgency]}</strong></p>}
            <p className="message">{q.problem}</p>
            {q.notes && <p className="message">Notes: {q.notes}</p>}
            <p className="fine-muted">
              {when.format(new Date(q.at))} · {sourceSummary(q)}
              {q.source.referrer && <> · from {q.source.referrer}</>}
              {q.source.landing && <> · first page {q.source.landing}</>}
              {Object.keys(q.source.utm).length > 0 && <> · tags {Object.entries(q.source.utm).map(([k, v]) => `${k.replace("utm_", "")}=${v}`).join(", ")}</>}
            </p>
          </div>
        ))}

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

        <h2>Guides and updates list</h2>
        <p><strong>{news.result} subscribed.</strong> These people ticked the box to hear about new guides. Reminder signups are counted separately.</p>

        <h2>Reminder emails</h2>
        <p>
          {remindersOn ? "On. They go out once a day, in the morning." : "Off. Nobody gets reminders yet."}{" "}
          {subscribers.result} signed up.
        </p>
        {mailReady() ? <TestReminder /> : <p className="fine-muted">Email isn&apos;t connected yet.</p>}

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
