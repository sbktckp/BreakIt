// Turns a report into the files a problem setter actually needs: 01.in / 01.out
// pairs in a zip. The zip is stored uncompressed, which keeps this dependency-free.
import type { Report } from "@/engine/types";

export interface TestFile {
  name: string;
  content: string;
}

/** The generated tests plus every shrunk counterexample that is stored in full. */
export function testFiles(report: Report): TestFile[] {
  const tests = [...(report.tests ?? [])];
  const seen = new Set(tests.map((test) => test.input));
  for (const row of report.rows) {
    const example = row.counterexample;
    // Long inputs are stored clipped, and a slow run has no smaller form.
    if (!example || example.verdict === "TLE" || example.input.includes("…")) continue;
    if (seen.has(example.input)) continue;
    seen.add(example.input);
    tests.push({ group: `Counterexample: ${row.name}`, input: example.input, expected: example.expected });
  }
  if (!tests.length) return [];

  const width = Math.max(2, String(tests.length).length);
  const line = (text: string) => (text.endsWith("\n") ? text : `${text}\n`);
  const index = tests.map((test, i) => `${String(i + 1).padStart(width, "0")}  ${test.group}`);
  return [
    ...tests.flatMap((test, i) => {
      const id = String(i + 1).padStart(width, "0");
      return [
        { name: `${id}.in`, content: line(test.input) },
        { name: `${id}.out`, content: line(test.expected) },
      ];
    }),
    { name: "index.txt", content: line(index.join("\n")) },
  ];
}

const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(bytes: Uint8Array) {
  let c = 0xffffffff;
  for (const byte of bytes) c = TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function zip(files: TestFile[]): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const body: number[] = [];
  const directory: number[] = [];
  const u16 = (out: number[], v: number) => out.push(v & 0xff, (v >>> 8) & 0xff);
  const u32 = (out: number[], v: number) => {
    u16(out, v & 0xffff);
    u16(out, v >>> 16);
  };
  const append = (out: number[], bytes: Uint8Array) => {
    for (const byte of bytes) out.push(byte);
  };
  // Fields shared by both headers: version, flags, method, time, date (1 Jan 1980), checksum, sizes, name length.
  const meta = (out: number[], crc: number, size: number, name: number) => {
    for (const v of [20, 0, 0, 0, 33]) u16(out, v);
    u32(out, crc);
    u32(out, size);
    u32(out, size);
    u16(out, name);
    u16(out, 0);
  };

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const crc = crc32(data);
    const offset = body.length;
    u32(body, 0x04034b50);
    meta(body, crc, data.length, name.length);
    append(body, name);
    append(body, data);

    u32(directory, 0x02014b50);
    u16(directory, 20);
    meta(directory, crc, data.length, name.length);
    for (const v of [0, 0, 0]) u16(directory, v);
    u32(directory, 0);
    u32(directory, offset);
    append(directory, name);
  }

  const end: number[] = [];
  u32(end, 0x06054b50);
  for (const v of [0, 0, files.length, files.length]) u16(end, v);
  u32(end, directory.length);
  u32(end, body.length);
  u16(end, 0);
  return new Uint8Array([...body, ...directory, ...end]);
}
