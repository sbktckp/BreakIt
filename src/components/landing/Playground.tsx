"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { puzzles, type Found } from "@/lib/playground";
import { EASE } from "./motion";

type Outcome = { expected: string; got: string; found?: Found } | { error: string } | null;

export function Playground() {
  const [puzzleId, setPuzzleId] = useState(puzzles[0].id);
  const puzzle = puzzles.find((p) => p.id === puzzleId)!;
  const [bugName, setBugName] = useState(puzzle.bugs[0].name);
  const [text, setText] = useState(puzzle.start);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [broken, setBroken] = useState<string[]>([]);
  const [seed, setSeed] = useState(1);
  const bug = puzzle.bugs.find((b) => b.name === bugName) ?? puzzle.bugs[0];
  const total = puzzles.reduce((sum, p) => sum + p.bugs.length, 0);
  const wrong = outcome && !("error" in outcome) && outcome.got !== outcome.expected;

  function choosePuzzle(id: string) {
    const next = puzzles.find((p) => p.id === id)!;
    setPuzzleId(id);
    setBugName(next.bugs[0].name);
    setText(next.start);
    setOutcome(null);
  }

  function attack() {
    const result = puzzle.attack(bug.name, text);
    setOutcome(result);
    const key = `${puzzle.id}:${bug.name}`;
    if (!("error" in result) && result.got !== result.expected && !broken.includes(key)) {
      setBroken([...broken, key]);
    }
  }

  function find() {
    const found = puzzle.find(bug.name, seed);
    setSeed(seed + 1);
    if (!found) return setOutcome({ error: "No counterexample this round. Try again." });
    setText(found.input);
    const result = puzzle.attack(bug.name, found.input);
    setOutcome("error" in result ? result : { ...result, found });
  }

  return (
    <>
      <nav className="tabs" aria-label="Playground problems">
        {puzzles.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === puzzle.id} onClick={() => choosePuzzle(p.id)}>
            {p.title}
          </button>
        ))}
      </nav>
      <div className="play">
        <section className="card">
          <p>{puzzle.statement}</p>
          <p className="muted label">Pick a wrong solution to attack</p>
          <div className="bugs">
            {puzzle.bugs.map((b) => (
              <button
                key={b.name}
                type="button"
                aria-pressed={b.name === bug.name}
                onClick={() => {
                  setBugName(b.name);
                  setOutcome(null);
                }}
              >
                {broken.includes(`${puzzle.id}:${b.name}`) && "✓ "}
                {b.name}
              </button>
            ))}
          </div>
          <pre>{bug.snippet}</pre>
          <p className="muted">It passes the sample test. Can you find an input where it fails?</p>
        </section>

        <form
          className="card form"
          onSubmit={(e) => {
            e.preventDefault();
            attack();
          }}
        >
          <label htmlFor="attack">Your test input</label>
          <textarea
            id="attack"
            rows={4}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOutcome(null);
            }}
            spellCheck={false}
          />
          <p className="muted">{puzzle.hint}</p>
          <div className="actions">
            <button type="submit" className="button">
              Run my input
            </button>
            <button type="button" className="button ghost" onClick={find}>
              Let BreakIt find it
            </button>
          </div>
        </form>
      </div>

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {outcome && (
            <motion.section
              key={JSON.stringify(outcome)}
              className={`card verdict-card ${"error" in outcome ? "" : wrong ? "passed" : "failed"}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              {"error" in outcome ? (
                <p className="error-dark">{outcome.error}</p>
              ) : (
                <>
                  <h2>
                    {wrong
                      ? outcome.found
                        ? "BreakIt broke it"
                        : "You broke it"
                      : "It survived this one. Try a nastier input."}
                  </h2>
                  <div className="grid">
                    <div>
                      <div className="muted label">Correct answer</div>
                      <pre>{outcome.expected}</pre>
                    </div>
                    <div>
                      <div className="muted label">{bug.name} prints</div>
                      <pre className={wrong ? "WA" : "AC"}>{outcome.got}</pre>
                    </div>
                  </div>
                  {wrong && <p>{bug.misconception}</p>}
                  {outcome.found && (
                    <p className="muted">
                      Found after {outcome.found.tries} tries by “{outcome.found.strategy}”
                      {outcome.found.shrunkTo < outcome.found.shrunkFrom &&
                        `, then shrunk from ${outcome.found.shrunkFrom} to ${outcome.found.shrunkTo} items`}
                      .
                    </p>
                  )}
                </>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
      <p className="muted center">
        Broken by hand: {broken.length} of {total}. This runs in your browser. Sign in to attack your own C++.
      </p>
    </>
  );
}
