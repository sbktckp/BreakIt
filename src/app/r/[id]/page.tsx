import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import type { Report } from "@/engine/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Report | BreakIt" };

export default async function SharedReport({ params }: PageProps<"/r/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  // The owner can read it directly; anyone else only if it was shared.
  const own = await supabase.from("runs").select("title, report").eq("id", id).maybeSingle();
  const found = own.data ?? (await supabase.rpc("shared_run", { run_id: id })).data?.[0];
  if (!found?.report) notFound();

  return (
    <div className="dark">
      <main className="page">
        <p className="crumbs">
          <Link href="/">BreakIt</Link>
          <Link href="/app">Open the workspace →</Link>
        </p>
        <h1 className="workspace-title">{found.title}</h1>
        <ReportView report={found.report as Report} title={found.title} />
      </main>
    </div>
  );
}
