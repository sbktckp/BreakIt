"use client";

import { Download } from "lucide-react";
import type { Report } from "@/engine/types";
import { testFiles, zip } from "@/lib/testfiles";

export function DownloadTests({ report }: { report: Report }) {
  const files = testFiles(report);
  if (!files.length) return null;
  const count = (files.length - 1) / 2;

  function download() {
    const url = URL.createObjectURL(new Blob([zip(files)], { type: "application/zip" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "breakit-tests.zip";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="card">
      <h2>Take the tests with you</h2>
      <p className="muted">
        {count} tests as numbered .in and .out files, ready for your judge. Very large stress inputs are not included.
      </p>
      <button type="button" className="button small" onClick={download}>
        <Download size={15} /> Download .zip
      </button>
    </section>
  );
}
