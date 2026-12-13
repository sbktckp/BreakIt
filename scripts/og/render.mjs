// Renders card.html to the social preview image with the locally installed Chrome.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const work = mkdtempSync(path.join(tmpdir(), "og-"));
const shot = path.join(work, "shot.png");

execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  `--user-data-dir=${path.join(work, "profile")}`,
  "--window-size=1200,800",
  "--virtual-time-budget=10000",
  `--screenshot=${shot}`,
  pathToFileURL(path.resolve("scripts/og/card.html")).href,
]);
// The window is taller than the card so that browser chrome cannot clip it.
await sharp(shot)
  .extract({ left: 0, top: 0, width: 1200, height: 630 })
  .png({ compressionLevel: 9, palette: true, quality: 95 })
  .toFile("src/app/opengraph-image.png");
rmSync(work, { recursive: true, force: true, maxRetries: 5 });
