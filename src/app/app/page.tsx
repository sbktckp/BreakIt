import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/Workspace";
import { problems } from "@/engine/problems";
import { aiEnabled } from "@/lib/suggest";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Workspace | BreakIt" };

export default async function WorkspacePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: history } = await supabase
    .from("runs")
    .select("id, title, created_at")
    .not("report", "is", null)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <div className="dark">
      <header className="bar-top">
        <Link href="/">
          <Image src="/brand/breakit-logo-dark.svg" alt="BreakIt home" width={170} height={50} unoptimized />
        </Link>
        <form action="/auth/signout" method="post">
          <span className="muted">{data.claims.email}</span>
          <button type="submit" className="button ghost">
            Sign out
          </button>
        </form>
      </header>
      <main className="page">
        <h1 className="workspace-title">Break a solution</h1>
        <p className="muted">Paste your correct solution and a suspect one. BreakIt looks for an input where they disagree.</p>
        <Workspace
          problems={problems.map(({ id, title, statement }) => ({ id, title, statement }))}
          history={history ?? []}
          ai={aiEnabled()}
        />
      </main>
    </div>
  );
}
