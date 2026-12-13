"use client";

import { useState } from "react";
import type { Report } from "@/engine/types";
import { Insights } from "./Insights";
import { CaseFiles } from "./landing/CaseFiles";
import { KillMatrix } from "./KillMatrix";
import { Overview } from "./Overview";
import { Strength } from "./Strength";

export interface DemoRecord {
  id: string;
  title: string;
  statement: string;
  constraints: string;
  report: Report;
}

export function Explorer({ records }: { records: DemoRecord[] }) {
  const [selected, setSelected] = useState(records[0].id);
  const record = records.find((r) => r.id === selected) ?? records[0];

  return (
    <>
      <nav className="tabs" aria-label="Demo problems">
        {records.map((r) => (
          <button key={r.id} type="button" aria-pressed={r.id === record.id} onClick={() => setSelected(r.id)}>
            {r.title}
          </button>
        ))}
      </nav>
      <section className="card">
        <h2>{record.title}</h2>
        <p>{record.statement}</p>
        <p className="muted">{record.constraints}</p>
      </section>
      <Overview key={`o-${record.id}`} report={record.report} />
      <Strength key={record.id} report={record.report} />
      <Insights key={`i-${record.id}`} report={record.report} />
      <KillMatrix report={record.report} />
      <CaseFiles key={`cases-${record.id}`} report={record.report} />
    </>
  );
}
