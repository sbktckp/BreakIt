// Bundles the engine into one string so the web app can upload it to a sandbox.
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";

const out = await build({
  entryPoints: ["src/engine/worker.ts"],
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
});
mkdirSync("src/generated", { recursive: true });
writeFileSync("src/generated/worker-source.ts", `export const WORKER_SOURCE = ${JSON.stringify(out.outputFiles[0].text)};\n`);
