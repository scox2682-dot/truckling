"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Authority, Carrier } from "@/lib/carrier/normalize";
import { count } from "@/lib/count";
import { prettyIso } from "@/lib/deadlines";

type State = { s: "idle" } | { s: "loading" } | { s: "error"; message: string } | { s: "done"; carrier: Carrier; waiting?: boolean };

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const STATUS_CHIP: Record<string, string> = { Active: "green", Pending: "amber", Inactive: "brick" };
const Chip = ({ status }: { status: string }) => <span className={`chip chip-${STATUS_CHIP[status] ?? "info"}`}>{status}</span>;

export default function CarrierLookup() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<"dot" | "mc">("dot");
  const [state, setState] = useState<State>({ s: "idle" });
  const latest = useRef(0);

  async function search(text: string, kind: "dot" | "mc") {
    const id = ++latest.current;
    setState({ s: "loading" });
    count("lookup");
    const qs = new URLSearchParams({ q: text.trim(), type: kind });
    window.history.replaceState(null, "", `?${qs}`);
    // The quick answer covers the basics. It's dropped if the full one beats it or the person searches again.
    let quick: Carrier | null = null;
    let finished = false;
    const early = fetch(`/api/lookup?${qs}&quick=1`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.ok) return;
        quick = d.carrier;
        if (!finished && id === latest.current) setState({ s: "done", carrier: d.carrier, waiting: true });
      })
      .catch(() => {});
    let next: State;
    let failed = false;
    try {
      const res = await fetch(`/api/lookup?${qs}`);
      const data = await res.json();
      failed = res.status >= 500;
      next = data.ok ? { s: "done", carrier: data.carrier } : { s: "error", message: data.error };
    } catch {
      failed = true;
      next = { s: "error", message: "Couldn't reach us. Check your connection and try again." };
    }
    if (failed) {
      await early;
      if (quick) next = { s: "done", carrier: quick };
    }
    finished = true;
    if (id === latest.current) setState(next); // ignore slow answers to an older search
  }

  // Shared links like /lookup?q=1234567&type=dot run on arrival.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const text = p.get("q");
    if (!text) return;
    const kind = p.get("type") === "mc" ? "mc" : "dot";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the shared link on first load
    setQ(text);
    setType(kind);
    search(text, kind);
  }, []);

  return (
    <div className="lookup">
      <form
        className="card lookup-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) search(q, type);
        }}
      >
        <fieldset className="lookup-type">
          <legend>Search by</legend>
          <label className="check"><input type="radio" name="type" checked={type === "dot"} onChange={() => setType("dot")} /><span>USDOT number</span></label>
          <label className="check"><input type="radio" name="type" checked={type === "mc"} onChange={() => setType("mc")} /><span>MC number</span></label>
        </fieldset>
        <div className="lookup-row">
          <label className="field">
            <span>{type === "dot" ? "USDOT number" : "MC number"}</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={type === "dot" ? "e.g. 1234567" : "e.g. MC123456"} maxLength={30} autoComplete="off" required />
          </label>
          <button className="btn" type="submit" disabled={state.s === "loading"}>{state.s === "loading" ? "Looking…" : "Look it up"}</button>
        </div>
      </form>

      <div aria-live="polite">
        {state.s === "loading" && <p className="fine-muted">Checking the public records. This can take a few seconds…</p>}
        {state.s === "error" && <p className="notice notice-error">{state.message}</p>}
        {state.s === "done" && <Result c={state.carrier} waiting={state.waiting} />}
      </div>
    </div>
  );
}

function Result({ c, waiting }: { c: Carrier; waiting?: boolean }) {
  const missing = waiting ? "Still checking…" : "Couldn't load";
  const facts: [string, string | null][] = [
    ["Location", [c.city, c.state].filter(Boolean).join(", ") || null],
    ["Type of operation", c.operation],
    ["Power units", c.powerUnits?.toLocaleString("en-US") ?? null],
    ["Drivers", c.drivers?.toLocaleString("en-US") ?? null],
    ["MCS-150 last updated", c.mcs150Date && prettyIso(c.mcs150Date)],
    [
      "Safety rating",
      c.partial ? missing : c.safetyRating ? `${c.safetyRating.rating}${c.safetyRating.date ? ` (${prettyIso(c.safetyRating.date)})` : ""}` : "None on file",
    ],
  ];
  return (
    <article className="carrier">
      <header className="card">
        <h2>{c.legalName}</h2>
        {c.dbaName && <p>Also does business as {c.dbaName}</p>}
        <p className="carrier-status">
          <strong>USDOT {c.dot}</strong> {c.usdotStatus && <Chip status={c.usdotStatus} />}
          {c.partial && <span className="fine-muted">Status: {missing}</span>}
        </p>
        <dl className="facts">
          {facts.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {c.partial && !waiting && <p className="fine-muted">FMCSA&apos;s file with the USDOT status and safety rating isn&apos;t answering right now. Try again in a minute, or check SAFER below.</p>}
        {!c.partial && !c.safetyRating && <p className="fine-muted">No rating is common. Ratings come from an FMCSA review, and most carriers don&apos;t have one.</p>}
      </header>

      {c.live && (
        <section className="card">
          <h3>Live from FMCSA</h3>
          {c.live.outOfService ? (
            <p><span className="chip chip-brick">Out of service</span> FMCSA lists an out-of-service order{c.live.outOfServiceDate ? ` dated ${c.live.outOfServiceDate}` : ""}.</p>
          ) : (
            c.live.allowedToOperate !== null && <p>FMCSA lists this carrier as {c.live.allowedToOperate ? "allowed" : <strong>not allowed</strong>} to operate.</p>
          )}
          {c.live.basics.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead><tr><th>BASIC safety category</th><th>Percentile</th><th>FMCSA alert</th></tr></thead>
                <tbody>{c.live.basics.map((b) => <tr key={b.name}><td>{b.name}</td><td>{b.result}</td><td>{b.alert ? "Yes" : "None shown"}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section>
        <h3>Operating authority and insurance on file</h3>
        {c.authorities.length === 0 && (
          <p>No operating authority on record. That&apos;s normal for private carriers and many in-state carriers. Most interstate for-hire carriers need it.</p>
        )}
        <div className="authorities">
          {c.authorities.map((a, i) => <AuthorityCard key={`${a.docket}-${a.type}-${i}`} a={a} />)}
        </div>
      </section>

      <p className="fine-muted">
        {c.asOf && <strong>Data as of {prettyIso(c.asOf)}. </strong>}
        Source: FMCSA&apos;s public data files{c.partial ? ". Company details here come from a monthly file." : ", refreshed daily."} An active USDOT number is not the same as authority to haul for hire. This is
        public information, not a recommendation. Before you book or sign, confirm it at the source.
      </p>
      <p className="card-actions">
        <a href={`https://safer.fmcsa.dot.gov/query.asp?searchtype=ANY&query_type=queryCarrierSnapshot&query_param=USDOT&query_string=${c.dot}`} target="_blank" rel="noopener noreferrer">Check it on FMCSA&apos;s SAFER site ↗</a>
        <a href="https://motus.dot.gov/" target="_blank" rel="noopener noreferrer">Search in Motus ↗</a>
        <Link href={`/tracker?usdot=${c.dot}`}>Is this you? See your deadlines</Link>
      </p>
    </article>
  );
}

function AuthorityCard({ a }: { a: Authority }) {
  const onFile = (x: { required: boolean; onFile: boolean }) => `${x.onFile ? "On file" : "Not on file"}${x.required ? " (required)" : ""}`;
  return (
    <div className={`status-card status-${STATUS_CHIP[a.status] ?? "info"}`}>
      <div className="status-top"><Chip status={a.status} /><span className="days">{a.docket}</span></div>
      <h4>{a.type}</h4>
      <dl className="facts">
        {a.liability && (
          <div>
            <dt>Liability insurance on file</dt>
            <dd>
              {a.liability.onFile === null ? "Not listed" : a.liability.onFile > 0 ? money(a.liability.onFile) : "None"}
              {a.liability.required ? ` (minimum ${money(a.liability.required)})` : ""}
            </dd>
          </div>
        )}
        {a.cargo && <div><dt>Cargo insurance</dt><dd>{onFile(a.cargo)}</dd></div>}
        {a.bond && <div><dt>Bond or trust fund</dt><dd>{onFile(a.bond)}</dd></div>}
      </dl>
    </div>
  );
}
