"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Report } from "@/engine/types";
import { EASE, Magnetic } from "./motion";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

const SHORT: Record<string, string> = {
  "Sample only": "Sample",
  "Random small": "Random",
  "Single element": "Single",
  "All negative": "Negative",
  "Extreme values": "Extreme",
  "Max size": "Max",
};

/** The hero card is a live miniature of a real recorded kill matrix. */
function MatrixCard({ title, report }: { title: string; report: Report }) {
  const { sampleOnly, all, total } = report.score;
  return (
    <div className="hero-card">
      <div className="hero-card-head">
        <span>{title}</span>
        <span className="chip">recorded run</span>
      </div>
      <div className="mini" style={{ gridTemplateColumns: `minmax(92px,1.5fr) repeat(${report.columns.length}, minmax(0,1fr))` }}>
        <b />
        {report.columns.map((column) => (
          <em key={column} title={column}>
            {SHORT[column] ?? column}
          </em>
        ))}
        {report.rows.map((row, r) => (
          <div key={row.name} className="mini-row">
            <span>{row.name}</span>
            {report.columns.map((column, c) => (
              <motion.i
                key={column}
                title={`${column}: ${row.cells[column]}`}
                className={row.cells[column]}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + (r + c) * 0.07, ease: EASE }}
              />
            ))}
          </div>
        ))}
      </div>
      <ul className="legend">
        <li className="AC">Survived</li>
        <li className="WA">Caught</li>
        <li className="TLE">Too slow</li>
      </ul>
      <dl className="meters">
        {(
          [
            ["Sample test only", sampleOnly, "weak"],
            ["BreakIt tests", all, "strong"],
          ] as const
        ).map(([label, caught, kind], i) => (
          <div key={kind} className={kind}>
            <dt>{label}</dt>
            <dd>
              {caught}/{total}
            </dd>
            <motion.span
              aria-hidden
              initial={{ scaleX: 0 }}
              animate={{ scaleX: caught / total }}
              transition={{ duration: 0.9, delay: 1.2 + i * 0.35, ease: EASE }}
            />
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Hero({ title, report }: { title: string; report: Report }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 16 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 16 });

  return (
    <section
      id="top"
      className="hero-dark"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - box.left) / box.width - 0.5);
        my.set((e.clientY - box.top) / box.height - 0.5);
      }}
    >
      <div aria-hidden className="glow glow-a" />
      <div aria-hidden className="glow glow-b" />
      <div aria-hidden className="grid-lines" />
      <div className="wrap hero">
        <div>
          <motion.a className="by-group" href="https://examlytics.in/group" {...rise(0)}>
            An open-source project by Examlytics Group of Companies
          </motion.a>
          <motion.p className="eyebrow" {...rise(0.05)}>
            For competitive programming problem setters
          </motion.p>
          <motion.h1 {...rise(0.15)}>
            We test
            <br />
            {/* The logo's fracture, cut through the words it is about. */}
            <span className="crack">
              <span>your tests.</span>
              <span aria-hidden>your tests.</span>
            </span>
          </motion.h1>
          <motion.p className="lead" {...rise(0.3)}>
            Weak test data lets wrong solutions get Accepted. BreakIt attacks your test set before
            contestants do, and shows you exactly where it gives way.
          </motion.p>
          <motion.div className="actions" {...rise(0.45)}>
            <Magnetic>
              <Link href="/login" className="button">
                Start breaking <ArrowRight size={17} />
              </Link>
            </Magnetic>
            <Magnetic>
              <a href="#try" className="button glass">
                Try it, no sign-in
              </a>
            </Magnetic>
          </motion.div>
        </div>
        <motion.div className="tilt" {...rise(0.3)}>
          <motion.div style={{ rotateX, rotateY }}>
            <MatrixCard title={title} report={report} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
