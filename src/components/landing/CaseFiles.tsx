"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Scissors, Target, Timer, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { anchor } from "@/components/Counterexamples";
import type { Report } from "@/engine/types";
import { EASE } from "./motion";

/** The landing page's view of the counterexamples: one broken solution at a time. */
export function CaseFiles({ report }: { report: Report }) {
  const cases = report.rows.filter((row) => row.counterexample);
  const [name, setName] = useState(cases[0]?.name);
  const panel = useRef<HTMLDivElement>(null);
  const current = cases.find((row) => row.name === name) ?? cases[0];

  // Cells in the kill matrix link to "#case-N": open that case here.
  useEffect(() => {
    function open(event: MouseEvent) {
      const link = (event.target as Element).closest('a[href^="#case-"]');
      const row = report.rows.find((r) => `#${anchor(report, r.name)}` === link?.getAttribute("href"));
      if (!row) return;
      event.preventDefault();
      setName(row.name);
      panel.current?.scrollIntoView({ block: "center" });
    }
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, [report]);

  if (!current?.counterexample) return null;
  const example = current.counterexample;
  const slow = example.verdict === "TLE";
  const { size, originalSize } = example;
  const shrunk = size !== undefined && originalSize !== undefined && size < originalSize;

  return (
    <div className="cases" ref={panel}>
      <div className="case-list" role="group" aria-label="Broken solutions">
        {cases.map((row, i) => (
          <button key={row.name} type="button" aria-pressed={row === current} onClick={() => setName(row.name)}>
            {row === current && <motion.span layoutId="case-marker" className="case-marker" />}
            <small>Case {String(i + 1).padStart(2, "0")}</small>
            <b>{row.name}</b>
            <span className={`badge ${row.counterexample!.verdict}`}>{row.counterexample!.verdict}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={current.name}
          className="case-file"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22, ease: EASE }}
        >
          <header>
            <div>
              <h3>{current.name}</h3>
              <p>{current.misconception}</p>
            </div>
            <motion.strong
              className={`stamp ${slow ? "slow" : ""}`}
              initial={{ scale: 2.2, opacity: 0, rotate: -24 }}
              animate={{ scale: 1, opacity: 1, rotate: -8 }}
              transition={{ delay: 0.25, type: "spring", stiffness: 320, damping: 18 }}
            >
              {slow ? "Too slow" : "Broken"}
            </motion.strong>
          </header>

          <div className="terminal">
            <div className="terminal-bar">
              <i />
              <i />
              <i />
              <span>counterexample.in</span>
              {!example.input.includes("…") && <CopyButton text={example.input} />}
            </div>
            <pre>{example.input}</pre>
          </div>

          <div className="face-off">
            <div className="side right">
              <span>
                <Check size={14} /> Correct solution
              </span>
              <output>{example.expected}</output>
            </div>
            <svg aria-hidden viewBox="0 0 24 100" preserveAspectRatio="none">
              <motion.path
                d="M16 0 L7 42 L17 56 L8 100"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              />
            </svg>
            <div className={`side wrong ${slow ? "slow" : ""}`}>
              <span>
                {slow ? <Timer size={14} /> : <X size={14} />} {current.name}
              </span>
              <output>{example.got}</output>
              {slow && (
                <motion.i
                  aria-hidden
                  className="timeout"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.3, duration: 2, ease: "linear" }}
                />
              )}
            </div>
          </div>

          <footer>
            <p>
              <Target size={15} />
              <span>
                Found by <b>{example.strategy}</b>, which targets {example.why.toLowerCase()}.
              </span>
            </p>
            {shrunk && (
              <p>
                <Scissors size={15} />
                <span>
                  Shrunk from {originalSize} to <b>{size}</b> characters
                </span>
                <span aria-hidden className="shrink">
                  <motion.i
                    initial={{ width: "100%" }}
                    animate={{ width: `${(size / originalSize) * 100}%` }}
                    transition={{ delay: 0.45, duration: 0.8, ease: EASE }}
                  />
                </span>
              </p>
            )}
          </footer>
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
