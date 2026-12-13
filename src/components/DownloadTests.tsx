"use client";

import { Download, FileText } from "lucide-react";
import type { Report } from "@/engine/types";
import { toMarkdown } from "@/lib/summary";
import { testFiles, zip } from "@/lib/testfiles";

function save(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function DownloadTests({ report, title }: { report: Report; title: string }) {
  const files = testFiles(report);
  const count = (files.length - 1) / 2;

  return (
    <section className="card">
      <h2>Take it with you</h2>
      <p className="muted">
        {files.length
          ? `${count} tests as numbered .in and .out files, ready for your judge. Very large stress inputs are not included.`
          : "The report as Markdown, for your review notes."}
      </p>
      <div className="downloads">
        {files.length > 0 && (
          <button
            type="button"
            className="button small"
            onClick={() => save("breakit-tests.zip", new Blob([zip(files)], { type: "application/zip" }))}
          >
            <Download size={15} /> Tests (.zip)
          </button>
        )}
        <button
          type="button"
          className="button ghost"
          onClick={() => save("breakit-report.md", new Blob([toMarkdown(title, report)], { type: "text/markdown" }))}
        >
          <FileText size={15} /> Report (.md)
        </button>
      </div>
    </section>
  );
}
