"use client";

import { Link2, Link2Off, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { OUTCOME_LABEL, type Outcome } from "@/lib/summary";
import { useShare } from "./useShare";

export interface PastRun {
  id: string;
  title: string;
  created_at: string;
  shared: boolean;
  outcome: Outcome;
  caught: number;
  total: number;
}

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

function Item({ run }: { run: PastRun }) {
  const { shared, message, update, copy } = useShare(run.id, run.shared);
  return (
    <li>
      <span className={`pill-tag ${run.outcome}`}>{OUTCOME_LABEL[run.outcome]}</span>
      <div className="history-main">
        <Link href={`/r/${run.id}`}>{run.title}</Link>
        <span className="muted">
          {when(run.created_at)} · {run.caught}/{run.total} caught{message && ` · ${message}`}
        </span>
      </div>
      <div className="history-actions">
        {shared ? (
          <>
            <button type="button" className="button ghost" onClick={copy}>
              <Link2 size={14} /> Copy link
            </button>
            <button type="button" className="button ghost" onClick={() => update(false)}>
              <Link2Off size={14} /> Stop sharing
            </button>
          </>
        ) : (
          <button type="button" className="button ghost" onClick={() => update(true)}>
            <Link2 size={14} /> Share
          </button>
        )}
      </div>
    </li>
  );
}

/** Times are shown in the viewer's zone, so this renders only in the browser. */
export function History({ runs }: { runs: PastRun[] }) {
  const [query, setQuery] = useState("");
  const shown = runs.filter((run) => run.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section className="card" id="history">
      <div className="history-head">
        <h2>Your reports</h2>
        {runs.length > 0 && (
          <label className="search">
            <Search size={14} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" aria-label="Search reports by name" />
          </label>
        )}
      </div>
      {!runs.length ? (
        <p className="muted">No reports yet. Start from an example above and press Break it.</p>
      ) : !shown.length ? (
        <p className="muted">No report has that name.</p>
      ) : (
        <ul className="history">
          {shown.map((run) => (
            <Item key={run.id} run={run} />
          ))}
        </ul>
      )}
    </section>
  );
}
