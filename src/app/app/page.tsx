import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/Workspace";
import type { PastRun } from "@/components/workspace/History";
import { problems } from "@/engine/problems";
import type { Report } from "@/engine/types";
import { HOURLY_LIMIT } from "@/lib/limits";
import { aiEnabled } from "@/lib/suggest";
import { outcome } from "@/lib/summary";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Workspace | BreakIt" };

export default async function WorkspacePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  // eslint-disable-next-line react-hooks/purity -- a server component renders once per request
  const anHourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const [{ data: rows }, { count }] = await Promise.all([
    supabase
      .from("runs")
      .select("id, title, created_at, shared, score:report->score, rows:report->rows")
      .not("report", "is", null)
      .order("created_at", { ascending: false })
      .limit(25),
    supabase.from("runs").select("id", { count: "exact", head: true }).gte("created_at", anHourAgo),
  ]);

  const history: PastRun[] = (rows ?? []).map((row) => {
    const score = row.score as Report["score"];
    return {
      id: row.id,
      title: row.title,
      created_at: row.created_at,
      shared: row.shared,
      outcome: outcome(row.rows as unknown as Report["rows"]),
      caught: score.all,
      total: score.total,
    };
  });

  return (
    <div className="dark">
      <header className="bar-top">
        <Link href="/">
          <Image src="/brand/breakit-logo-dark.svg" alt="BreakIt home" width={150} height={44} unoptimized />
        </Link>
        <nav aria-label="Workspace">
          <a href="#new">New run</a>
          <a href="#history">Reports</a>
        </nav>
        <form action="/auth/signout" method="post">
          <span className="muted email">{data.claims.email}</span>
          <button type="submit" className="button ghost">
            Sign out
          </button>
        </form>
      </header>
      <main className="page workspace" id="new">
        <h1 className="workspace-title">Break a solution</h1>
        <p className="muted">Paste your correct solution and a suspect one. BreakIt looks for an input where they disagree.</p>
        <Workspace
          userId={data.claims.sub}
          problems={problems.map(({ id, title, statement, constraints }) => ({ id, title, statement, constraints }))}
          history={history}
          used={Math.min(count ?? 0, HOURLY_LIMIT)}
          ai={aiEnabled()}
        />
      </main>
    </div>
  );
}
