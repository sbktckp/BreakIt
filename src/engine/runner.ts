// Compiles C++ and runs it with a time limit and an output cap.
// This executes arbitrary code: it must only run on a developer machine
// or inside an isolated sandbox, never in the web server process.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OUTPUT_CAP = 1 << 20;
const COMPILE_TIMEOUT = 60_000;

export interface RunResult {
  status: "OK" | "TLE" | "RE" | "OLE";
  out: string;
  err: string;
  ms: number;
}
export type CompileResult = { ok: true; exe: string } | { ok: false; error: string };

const work = mkdtempSync(join(tmpdir(), "breakit-"));
const cache = new Map<string, CompileResult>();

function exec(cmd: string, args: string[], input: string, timeoutMs: number): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = performance.now();
    const elapsed = () => Math.round(performance.now() - started);
    const child = spawn(cmd, args, { windowsHide: true });
    let out = "";
    let err = "";
    let reason: "TLE" | "OLE" | null = null;
    const stop = (why: "TLE" | "OLE") => {
      reason ??= why;
      child.kill("SIGKILL");
    };
    const timer = setTimeout(() => stop("TLE"), timeoutMs);
   child.stdout.on("data", (chunk) => {
       // Ignore trailing buffered chunks after SIGKILL is issued for OLE.
         if (reason === "OLE") return;
         out += chunk;
         if (out.length > OUTPUT_CAP) {
           out = out.slice(0, OUTPUT_CAP);
           stop("OLE");
         }
       });
    child.stderr.on("data", (chunk) => {
      if (err.length < 4000) err += chunk;
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ status: "RE", out, err: error.message, ms: elapsed() });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ status: reason ?? (code === 0 ? "OK" : "RE"), out, err, ms: elapsed() });
    });
    child.stdin.on("error", () => {}); // the program may exit without reading all input
    child.stdin.end(input);
  });
}

export async function compile(source: string): Promise<CompileResult> {
  const key = createHash("sha256").update(source).digest("hex").slice(0, 16);
  const cached = cache.get(key);
  if (cached) return cached;
  const src = join(work, `${key}.cpp`);
  const exe = join(work, `${key}.exe`);
  writeFileSync(src, source);
  const built = await exec("g++", ["-O2", "-std=c++17", ...(process.platform === "win32" ? ["-static"] : []), "-o", exe, src], "", COMPILE_TIMEOUT);
  if (built.status !== "OK") {
    return { ok: false, error: (built.err || built.status).split(src).join("solution.cpp") };
  }
  // The first launch of a new binary can be slow (antivirus scan on Windows).
  // Get it over with now so it is not counted against the time limit.
  await exec(exe, [], "1\n1\n", 10_000);
  const result: CompileResult = { ok: true, exe };
  cache.set(key, result);
  return result;
}

/** A timeout is only reported if it happens twice, to rule out a busy machine. */
export async function run(exe: string, input: string, timeoutMs: number): Promise<RunResult> {
  const first = await exec(exe, [], input, timeoutMs);
  return first.status === "TLE" ? exec(exe, [], input, timeoutMs) : first;
}

export const normalise = (output: string) => output.trim().split(/\s+/).join(" ");
