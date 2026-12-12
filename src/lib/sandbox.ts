// Runs a job inside a disposable Vercel Sandbox microVM. Submitted code never
// executes in the web server process.
import { Sandbox } from "@vercel/sandbox";
import type { Job } from "@/engine/job";
import type { Report } from "@/engine/types";
import { WORKER_SOURCE } from "@/generated/worker-source";

const DIR = "/vercel/sandbox";

export async function runInSandbox(job: Job): Promise<Report> {
  const sandbox = await Sandbox.create({ runtime: "node22", resources: { vcpus: 4 }, timeout: 280_000 });
  try {
    const install = await sandbox.runCommand({ cmd: "dnf", args: ["install", "-y", "-q", "gcc-c++"], sudo: true });
    if (install.exitCode !== 0) throw new Error("Could not prepare the compiler. Please try again.");
    // No network from here on: the next steps run code we did not write.
    await sandbox.updateNetworkPolicy("deny-all");
    await sandbox.writeFiles([
      { path: `${DIR}/worker.js`, content: WORKER_SOURCE },
      { path: `${DIR}/job.json`, content: JSON.stringify(job) },
    ]);
    await sandbox.runCommand({ cmd: "node", args: ["worker.js", "job.json", "result.json"], cwd: DIR, timeoutMs: 200_000 });
    const raw = await sandbox.readFileToBuffer({ path: `${DIR}/result.json` });
    if (!raw) throw new Error("The run took too long. Try smaller limits or a faster solution.");
    const result = JSON.parse(raw.toString("utf8")) as { report?: Report; error?: string };
    if (!result.report) throw new Error(result.error ?? "The run failed.");
    return result.report;
  } finally {
    await sandbox.stop().catch(() => {});
  }
}
