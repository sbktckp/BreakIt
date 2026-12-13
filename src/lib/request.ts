import type { Job } from "@/engine/job";
import { problems } from "@/engine/problems";
import { parseFormat } from "@/engine/spec";
import { MAX_CODE, MAX_TITLE } from "@/lib/limits";

/** Validates an untrusted request body. Throws a message safe to show the user. */
export function parseRunRequest(body: unknown): { job: Job; useAi: boolean; title?: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = (key: string, max: number) => {
    const value = b[key] ?? "";
    if (typeof value !== "string" || value.length > max) throw new Error(`“${key}” is missing or too long.`);
    return value.trim();
  };
  const problemId = text("problemId", 40);
  const code = text("code", MAX_CODE);
  if (problemId !== "custom") {
    if (!problems.some((p) => p.id === problemId)) throw new Error("Unknown problem.");
    return { job: { problemId, code: code || undefined }, useAi: false };
  }
  const reference = text("reference", MAX_CODE);
  const format = text("format", 2_000);
  const useAi = b.useAi === true;
  if (!reference) throw new Error("Paste the intended (correct) solution.");
  if (!code && !useAi) throw new Error("Paste the solution you want to test, or turn on AI suggestions.");
  parseFormat(format);
  const title = text("title", MAX_TITLE) || undefined;
  return { job: { problemId, code: code || undefined, reference, format }, useAi, title };
}
