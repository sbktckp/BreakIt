"use client";

import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { MAX_CODE } from "@/lib/limits";

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}

/** A textarea with line numbers, Tab to indent, and loading from a file. */
export function CodeEditor({ id, label, value, onChange, required, placeholder }: Props) {
  const gutter = useRef<HTMLPreElement>(null);
  const [leave, setLeave] = useState(false);
  const [problem, setProblem] = useState("");
  const lines = value.split("\n").length;

  async function load(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_CODE) return setProblem(`${file.name} is larger than ${MAX_CODE.toLocaleString("en")} bytes.`);
    setProblem("");
    onChange((await file.text()).replace(/\r\n/g, "\n"));
  }

  function keyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Esc lets the next Tab move focus, so keyboard users are not trapped.
    if (event.key === "Escape") return setLeave(true);
    if (event.key !== "Tab" || event.shiftKey || leave) return setLeave(false);
    event.preventDefault();
    const area = event.currentTarget;
    area.setRangeText("    ", area.selectionStart, area.selectionEnd, "end");
    onChange(area.value);
  }

  return (
    <div
      className="editor"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        load(e.dataTransfer.files[0]);
      }}
    >
      <div className="editor-head">
        <label htmlFor={id}>{label}</label>
        <label className="link file">
          <Upload size={13} /> Open file
          <input
            type="file"
            accept=".cpp,.cc,.cxx,.txt"
            onChange={(e) => {
              load(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <div className="editor-body">
        <pre ref={gutter} className="gutter" aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
        </pre>
        <textarea
          id={id}
          value={value}
          wrap="off"
          spellCheck={false}
          required={required}
          maxLength={MAX_CODE}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={keyDown}
          onScroll={(e) => {
            if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
          }}
        />
      </div>
      <div className="editor-foot">
        <span>{problem || "Tab indents. Press Esc, then Tab, to move on. You can drop a file here."}</span>
        <span>
          {lines} {lines === 1 ? "line" : "lines"} · {value.length.toLocaleString("en")}/{MAX_CODE.toLocaleString("en")}
        </span>
      </div>
    </div>
  );
}
