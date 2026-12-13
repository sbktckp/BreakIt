"use client";

import { useEffect, useState } from "react";

/** The server answers once, at the end, so this shows real elapsed time and no invented percentage. */
export function RunProgress() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="card progress-card">
      <div className="spinner" aria-hidden="true" />
      <div>
        <h2 role="status">Running in a sandbox</h2>
        <p className="muted">
          A clean machine starts, compiles your code with the network off, tests it and shrinks any failure. This usually
          takes about a minute. Keep this tab open.
        </p>
      </div>
      <div className="timer">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </div>
    </section>
  );
}
