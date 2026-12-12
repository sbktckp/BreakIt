"use client";

import { useState } from "react";
import type { Report } from "@/engine/types";
import { createClient } from "@/lib/supabase/client";
import { ReportView } from "./ReportView";

const EXAMPLE = {
  format: "int n 1 100000\narray a n -1000000000 1000000000",
  reference: `#include <bits/stdc++.h>
using namespace std;
int main(){
  int n; cin>>n; long long best=LLONG_MIN, cur=0, x;
  for(int i=0;i<n;i++){ cin>>x; cur=max(x,cur+x); best=max(best,cur); }
  cout<<best<<endl;
}`,
  code: `#include <bits/stdc++.h>
using namespace std;
int main(){
  int n; cin>>n; long long best=0, cur=0, x;
  for(int i=0;i<n;i++){ cin>>x; cur=max(0LL,cur+x); best=max(best,cur); }
  cout<<best<<endl;
}`,
};

export interface PastRun {
  id: string;
  title: string;
  created_at: string;
}

interface Props {
  problems: { id: string; title: string; statement: string }[];
  history: PastRun[];
  ai: boolean;
}

export function Workspace({ problems, history, ai }: Props) {
  const [problemId, setProblemId] = useState("custom");
  const [format, setFormat] = useState("");
  const [reference, setReference] = useState("");
  const [code, setCode] = useState("");
  const [useAi, setUseAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ id: string; report: Report; note?: string } | null>(null);
  const [link, setLink] = useState("");
  const custom = problemId === "custom";

  function fillExample() {
    setFormat(EXAMPLE.format);
    setReference(EXAMPLE.reference);
    setCode(EXAMPLE.code);
  }

  async function run(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    setLink("");
    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, code, reference, format, useAi }),
      });
      const data = await response.json().catch(() => ({ error: "The server took too long to answer." }));
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function share(id: string) {
    const { error } = await createClient().from("runs").update({ shared: true }).eq("id", id);
    if (error) return setError("Could not create the link.");
    const url = `${window.location.origin}/r/${id}`;
    setLink(url);
    await navigator.clipboard?.writeText(url).catch(() => {});
  }

  return (
    <>
      <form className="card form" onSubmit={run}>
        <label htmlFor="problem">Problem</label>
        <select
          id="problem"
          value={problemId}
          onChange={(e) => {
            setProblemId(e.target.value);
            setResult(null);
          }}
        >
          <option value="custom">My own problem</option>
          {problems.map((p) => (
            <option key={p.id} value={p.id}>
              Demo: {p.title}
            </option>
          ))}
        </select>
        {custom ? (
          <>
            <button type="button" className="link" onClick={fillExample}>
              Fill in an example
            </button>
            <label htmlFor="format">Input format, one value per line</label>
            <textarea
              id="format"
              rows={3}
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              placeholder={"int n 1 100000\narray a n -1000000000 1000000000"}
              spellCheck={false}
              required
            />
            <p className="muted">
              <code>int name lo hi</code> or <code>array name length lo hi</code>. A length or bound can be an earlier int.
            </p>
            <label htmlFor="reference">Intended (correct) solution, C++</label>
            <textarea id="reference" rows={10} value={reference} onChange={(e) => setReference(e.target.value)} spellCheck={false} required />
          </>
        ) : (
          <p>{problems.find((p) => p.id === problemId)?.statement}</p>
        )}
        <label htmlFor="code">{custom ? "Solution to test, C++" : "Your solution, C++ (optional)"}</label>
        <textarea id="code" rows={10} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} placeholder="#include <bits/stdc++.h>" />
        {custom && ai && (
          <label className="check">
            <input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} /> Also try AI-suggested wrong solutions
          </label>
        )}
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Running in a sandbox…" : "Break it"}
        </button>
        {busy && (
          <p className="muted" role="status">
            Starting a clean machine, compiling and testing. This takes about a minute.
          </p>
        )}
        {error && (
          <p role="alert" className="error-dark">
            {error}
          </p>
        )}
      </form>

      {result && (
        <>
          {result.note && <p className="muted">{result.note}</p>}
          <p>
            <button type="button" className="button ghost" onClick={() => share(result.id)}>
              Share this report
            </button>{" "}
            {link && <a href={link}>{link}</a>}
          </p>
          <ReportView report={result.report} />
        </>
      )}

      {history.length > 0 && (
        <section className="card">
          <h2>Your recent reports</h2>
          <ul className="history">
            {history.map((h) => (
              <li key={h.id}>
                <a href={`/r/${h.id}`}>{h.title}</a>
                <span className="muted">{h.created_at.slice(0, 16).replace("T", " ")} UTC</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
