import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Explorer, type DemoRecord } from "@/components/Explorer";
import reports from "@/data/reports.json";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Workspace | BreakIt" };

export default async function Workspace() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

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
        <h1 className="workspace-title">Workspace</h1>
        <p className="muted">Recorded engine runs on the demo problems. Live runs on your own code are being connected.</p>
        <Explorer records={reports as unknown as DemoRecord[]} />
      </main>
    </div>
  );
}
