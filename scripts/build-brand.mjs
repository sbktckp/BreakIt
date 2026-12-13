// Rewrites the mark in every brand file. The outlined wordmark paths are kept as they are.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.argv[2] ?? ".";
const file = (p) => path.join(root, p);

const B =
  "M16 8H54C70 8 80 17 80 29.5C80 38 75.5 44 69 47C79 50 86 58 86 69C86 83 74 92 58 92H16Z" +
  "M37 23V36H53C58 36 61 33.5 61 29.5C61 25.5 58 23 53 23Z" +
  "M37 62V77H57C63 77 66.5 74 66.5 69.5C66.5 65 63 62 57 62Z";
const ABOVE = "0,0 100,0 100,34.5 54,52.5 45,40.5 0,58.5";
const BELOW = "0,65.5 45,47.5 54,59.5 100,41.5 100,100 0,100";

const gradient = (id, from, to, [x1, y1, x2, y2]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
  `<stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

/** tone: "light" or "dark" background, or a single flat colour. */
function mark(tone) {
  const flat = tone.startsWith("#");
  const low = tone === "dark" ? ["#1D7C97", "#4BCBDD"] : ["#0A4F6E", "#2E9DB5"];
  const grads = flat ? "" : gradient("bi-up", "#F2620F", "#FFB534", [16, 55, 80, 8]) + gradient("bi-low", ...low, [16, 92, 86, 45]);
  const clips = `<clipPath id="bi-above"><polygon points="${ABOVE}"/></clipPath><clipPath id="bi-below"><polygon points="${BELOW}"/></clipPath>`;
  const half = (clip, fill) => `<path clip-path="url(#${clip})" fill-rule="evenodd" d="${B}" fill="${fill}"/>`;
  // The top half is knocked sideways: the break is the point of the mark.
  return `<defs>${grads}${clips}</defs><g transform="translate(4 0)">${half("bi-above", flat ? tone : "url(#bi-up)")}</g>${half("bi-below", flat ? tone : "url(#bi-low)")}`;
}

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;
const symbol = (tone) => svg(100, 100, `<g transform="translate(-3 0)">${mark(tone)}</g>`);
const icon = (bg, tone, radius = 112) =>
  svg(512, 512, `<rect width="512" height="512" rx="${radius}" fill="${bg}"/><g transform="translate(74 81) scale(3.5)">${mark(tone)}</g>`);

// Replace only the first top-level <g> (the old mark) in each lockup.
for (const layout of ["logo", "logo-stacked"]) {
  for (const tone of ["light", "dark"]) {
    const name = file(`public/brand/breakit-${layout}-${tone}.svg`);
    const source = fs.readFileSync(name, "utf8");
    const start = source.indexOf("<g transform=");
    const open = source.slice(start, source.indexOf(">", start) + 1);
    // The wordmark starts at the first path after the mark's last </g>.
    const end = source.lastIndexOf("</g>") + 4;
    fs.writeFileSync(name, source.slice(0, start) + open + mark(tone) + "</g>" + source.slice(end));
  }
}

const out = {
  "public/brand/breakit-symbol.svg": symbol("light"),
  "public/brand/breakit-symbol-black.svg": symbol("#111111"),
  "public/brand/breakit-symbol-white.svg": symbol("#FFFFFF"),
  "public/brand/breakit-app-icon.svg": icon("#0F2D46", "dark"),
  "public/brand/breakit-app-icon-reversed.svg": icon("#F7931E", "#FFFFFF"),
  "src/app/icon.svg": icon("#0F2D46", "dark"),
};
for (const [name, content] of Object.entries(out)) fs.writeFileSync(file(name), content);

const png = (source, size) => sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toBuffer();
// iOS rounds the corners itself, so the touch icon is square.
fs.writeFileSync(file("src/app/apple-icon.png"), await png(icon("#0F2D46", "dark", 0), 180));

// ICO container holding PNG images.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(out["src/app/icon.svg"], s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(sizes[i], at);
  head.writeUInt8(sizes[i], at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(image.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
fs.writeFileSync(file("src/app/favicon.ico"), Buffer.concat([head, ...images]));
