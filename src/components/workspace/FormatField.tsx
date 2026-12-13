"use client";

import { RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { previewFormat } from "@/lib/preview";

export function FormatField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [seed, setSeed] = useState(1);
  const preview = useMemo(() => (value.trim() ? previewFormat(value, seed) : null), [value, seed]);

  return (
    <div className="format">
      <div>
        <label htmlFor="format">Input format, one value per line</label>
        <textarea
          id="format"
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={"int n 1 100000\narray a n -1000000000 1000000000"}
          spellCheck={false}
          required
        />
        <p className="muted">
          <code>int name lo hi</code> or <code>array name length lo hi</code>. A length or bound can be an earlier int.
        </p>
      </div>
      <div aria-live="polite">
        <div className="editor-head">
          <span className="field-title">Sample generated input</span>
          {preview && "sample" in preview && (
            <button type="button" className="link" onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw size={13} /> Another
            </button>
          )}
        </div>
        {!preview ? (
          <pre className="muted">Describe the input to see what BreakIt will feed your solutions.</pre>
        ) : "sample" in preview ? (
          <pre>{preview.sample}</pre>
        ) : (
          <pre className="error-dark">{preview.error}</pre>
        )}
      </div>
    </div>
  );
}
