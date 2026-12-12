// Entry point bundled into the sandbox: node worker.js job.json result.json
import { readFileSync, writeFileSync } from "node:fs";
import { runJob } from "./job";

const [jobFile, resultFile] = process.argv.slice(2);

runJob(JSON.parse(readFileSync(jobFile, "utf8")))
  .then((report) => writeFileSync(resultFile, JSON.stringify({ report })))
  .catch((error: Error) => writeFileSync(resultFile, JSON.stringify({ error: error.message })));
