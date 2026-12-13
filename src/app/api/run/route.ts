import { NextResponse, type NextRequest } from "next/server";
import { problems } from "@/engine/problems";
import { CUSTOM_TITLE, HOURLY_LIMIT } from "@/lib/limits";
import { parseRunRequest } from "@/lib/request";
import { runInSandbox } from "@/lib/sandbox";
import { suggestWrongSolutions } from "@/lib/suggest";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 300;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Forbidden", 403);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return fail("Sign in to run your code.", 401);

  let parsed;
  try {
    parsed = parseRunRequest(await request.json());
  } catch (error) {
    return fail((error as Error).message, 400);
  }
  const { job, useAi, title: name } = parsed;

  const anHourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await supabase.from("runs").select("id", { count: "exact", head: true }).gte("created_at", anHourAgo);
  if ((count ?? 0) >= HOURLY_LIMIT) return fail(`Limit of ${HOURLY_LIMIT} runs an hour reached. Try again later.`, 429);

  const title = problems.find((p) => p.id === job.problemId)?.title ?? name ?? CUSTOM_TITLE;
  const { data: row, error: insertError } = await supabase.from("runs").insert({ title }).select("id").single();
  if (insertError) return fail("Could not record the run.", 500);

  let note: string | undefined;
  try {
    if (useAi) {
      try {
        job.suggested = await suggestWrongSolutions(job.reference!, job.format!);
        if (!job.suggested.length) note = "AI suggestions returned nothing this time.";
      } catch (error) {
        note = (error as Error).message;
      }
      if (!job.code && !job.suggested?.length) return fail(note ?? "No solutions to test.", 400);
    }
    const report = await runInSandbox(job);
    await supabase.from("runs").update({ report }).eq("id", row.id);
    return NextResponse.json({ id: row.id, report, note });
  } catch (error) {
    console.error("run failed", error);
    return fail((error as Error).message || "The run failed.", 500);
  }
}
