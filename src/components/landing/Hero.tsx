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

/** The hero card is a live miniature of a real recorded kill matrix. */
function MatrixCard({ title, report }: { title: string; report: Report }) {
  return (
    <div className="hero-card">
      <div className="hero-card-head">
        <span>{title}</span>
        <span className="chip">recorded run</span>
      </div>
      <div className="mini" style={{ gridTemplateColumns: `minmax(110px,1.6fr) repeat(${report.columns.length}, 1fr)` }}>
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
      <p>
        The sample test caught <b>{report.score.sampleOnly}</b> of {report.score.total}. Generated tests caught{" "}
        <b className="hot">{report.score.all}</b>.
      </p>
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
            by Examlytics Group of Companies
          </motion.a>
          <motion.p className="eyebrow" {...rise(0.05)}>
            For competitive programming problem setters
          </motion.p>
          <motion.h1 {...rise(0.15)}>
            Your tests passed.
            <br />
            <span className="gradient-text">Are they any good?</span>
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
