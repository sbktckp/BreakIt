"use client";

import { Link2, Link2Off, Play, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Report } from "@/engine/types";
import { CUSTOM_TITLE, HOURLY_LIMIT, MAX_TITLE } from "@/lib/limits";
import { ReportView } from "./ReportView";
import { CodeEditor } from "./workspace/CodeEditor";
import { examples } from "./workspace/examples";
import { FormatField } from "./workspace/FormatField";
import { History, type PastRun } from "./workspace/History";
import { RunProgress } from "./workspace/RunProgress";
import { useShare } from "./workspace/useShare";

interface Props {
  userId: string;
  problems: { id: string; title: string; statement: string; constraints: string }[];
  history: PastRun[];
  used: number;
  ai: boolean;
}

const EMPTY = { problemId: "custom", title: "", format: "", reference: "", code: "", useAi: false };
type Draft = typeof EMPTY;

/** Drafts stay in this browser only; the server never stores source code. */
function readDraft(key: string): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    const draft = { ...EMPTY };
    for (const name of Object.keys(EMPTY) as (keyof Draft)[]) {
      if (typeof saved[name] === typeof EMPTY[name]) Object.assign(draft, { [name]: saved[name] });
    }
    return draft;
  } catch {
    return EMPTY;
  }
}

const noop = () => () => {};

export function Workspace(props: Props) {
  // localStorage does not exist on the server, so the form mounts in the browser.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted ? <Form {...props} /> : <div className="card muted">Loading your workspace…</div>;
}

function ShareBar({ id }: { id: string }) {
  const { shared, message, update, copy } = useShare(id, false);
  return (
    <p className="share-bar">
      <button type="button" className="button ghost" onClick={shared ? copy : () => update(true)}>
        <Link2 size={14} /> {shared ? "Copy link" : "Share this report"}
      </button>
      {shared && (
        <button type="button" className="button ghost" onClick={() => update(false)}>
          <Link2Off size={14} /> Stop sharing
        </button>
      )}
      <span className="muted" role="status">
        {message}
      </span>
    </p>
  );
}

function Form({ userId, problems, history, used, ai }: Props) {
  const router = useRouter();
  const key = `breakit:draft:${userId}`;
  const [draft, setDraft] = useState(() => readDraft(key));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ id: string; title: string; report: Report; note?: string } | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const { problemId, title, format, reference, code, useAi } = draft;
  const demo = problems.find((p) => p.id === problemId);
  const custom = !demo;
  const left = Math.max(0, HOURLY_LIMIT - used);

  const set = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      // Storage is full or blocked; the form still works without a saved draft.
    }
  }, [key, draft]);

  useEffect(() => {
    if (result) results.current?.scrollIntoView({ block: "start" });
  }, [result]);

  function reset() {
    setResult(null);
    setError("");
  }

  async function run(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    reset();
    const name = demo?.title ?? (title.trim() || CUSTOM_TITLE);
    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId: demo?.id ?? "custom", title: demo ? "" : title, code, reference, format, useAi }),
      });
      const data = await response.json().catch(() => ({ error: "The server took too long to answer." }));
      if (data.error) setError(data.error);
      else setResult({ ...data, title: name });
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  return (
    <>
      <form
        className="card form"
        onSubmit={run}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (!busy && left) e.currentTarget.requestSubmit();
          }
        }}
      >
        <div className="tabs tabs-left" role="group" aria-label="Problem">
          {[{ id: "custom", title: "My own problem" }, ...problems].map((p) => (
            <button
              type="button"
              key={p.id}
              aria-pressed={p.id === "custom" ? custom : p.id === problemId}
              onClick={() => {
                set({ problemId: p.id });
                reset();
              }}
            >
              {p.id === "custom" ? p.title : `Demo: ${p.title}`}
            </button>
          ))}
        </div>

        {custom ? (
          <>
            <div className="examples">
              <span className="muted">Start from an example:</span>
              {examples.map((example) => (
                <button
                  type="button"
                  key={example.name}
                  onClick={() => {
                    if ((reference || code) && !window.confirm("Replace what you have written with this example?")) return;
                    set({ title: example.name, format: example.format, reference: example.reference, code: example.code });
                    reset();
                  }}
                >
                  {example.name}
                </button>
              ))}
            </div>
            <label htmlFor="title">Name this run (optional)</label>
            <input
              id="title"
              type="text"
              value={title}
              maxLength={MAX_TITLE}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="Round 12, problem C"
            />
            <FormatField value={format} onChange={(value) => set({ format: value })} />
          </>
        ) : (
          <div>
            <p>{demo.statement}</p>
            <p className="muted">{demo.constraints}</p>
          </div>
        )}

        <div className={custom ? "editors" : undefined}>
          {custom && (
            <CodeEditor
              id="reference"
              label="Intended (correct) solution, C++"
              value={reference}
              onChange={(value) => set({ reference: value })}
              placeholder="#include <bits/stdc++.h>"
              required
            />
          )}
          <CodeEditor
            id="code"
            label={custom ? "Solution to test, C++" : "Your solution, C++ (optional)"}
            value={code}
            onChange={(value) => set({ code: value })}
            placeholder="#include <bits/stdc++.h>"
          />
        </div>

        {custom && ai && (
          <label className="check">
            <input type="checkbox" checked={useAi} onChange={(e) => set({ useAi: e.target.checked })} /> Also try AI-suggested wrong
            solutions (sends your format and intended solution to Google Gemini)
          </label>
        )}

        <div className="run-bar">
          <button type="submit" className="button" disabled={busy || !left}>
            <Play size={15} /> {busy ? "Running…" : "Break it"}
          </button>
          <span className="muted">
            {left ? `Ctrl + Enter · ${left} of ${HOURLY_LIMIT} runs left this hour` : "You have used every run for this hour."}
          </span>
          <button
            type="button"
            className="link clear"
            onClick={() => {
              if (!window.confirm("Clear the form? Your saved draft will be removed.")) return;
              setDraft(EMPTY);
              reset();
            }}
          >
            <RotateCcw size={13} /> Clear
          </button>
        </div>
        <p className="muted fine">Your draft is saved in this browser only.</p>
        {error && (
          <p role="alert" className="error-dark">
            {error}
          </p>
        )}
      </form>

      {busy && <RunProgress />}

      {result && (
        <div ref={results} className="results">
          {result.note && <p className="muted">{result.note}</p>}
          <ShareBar key={result.id} id={result.id} />
          <ReportView report={result.report} title={result.title} />
        </div>
      )}

      <History runs={history} />
    </>
  );
}
