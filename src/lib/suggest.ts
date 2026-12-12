// Asks Gemini for plausible wrong solutions. Every suggestion is then verified by
// running it, so a bad suggestion can never produce a false verdict.
import type { Mutant } from "@/engine/types";

export const aiEnabled = () => Boolean(process.env.GEMINI_API_KEY);

export async function suggestWrongSolutions(reference: string, format: string): Promise<Mutant[]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return [];
  const model = process.env.GEMINI_MODEL ?? "gemini-flash-latest";
  const prompt = `You design tests for competitive programming. Below are an input format and the correct C++ solution.
Write 3 complete C++17 programs that a contestant might plausibly submit that are WRONG, each with a different misconception (wrong greedy, overflow, missed edge case, too slow).
Each reads the same input and prints in the same output format.
Reply with JSON only: [{"name": "short name", "misconception": "one sentence", "code": "..."}]

Input format, in order ("int name lo hi" or "array name length lo hi"):
${format}

Correct solution:
${reference}`;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error(`AI suggestions are unavailable (${response.status}).`);
  const data = await response.json();
  const parsed: unknown = JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]");
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((m) => typeof m?.name === "string" && typeof m?.code === "string")
    .slice(0, 3)
    .map((m) => ({
      name: `AI: ${m.name.slice(0, 40)}`,
      misconception: String(m.misconception ?? "").slice(0, 300),
      code: m.code.slice(0, 20_000),
    }));
}
