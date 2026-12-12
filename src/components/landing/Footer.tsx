"use client";

import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { EASE } from "./motion";

const REPO = "https://github.com/sbktckp/BreakIt";

const COLUMNS = [
  {
    title: "Product",
    links: [
      ["Try it", "#try"],
      ["How it works", "#how"],
      ["Recorded results", "#demo"],
      ["Sign in", "/login"],
    ],
  },
  {
    title: "Open source",
    links: [
      ["GitHub", REPO],
      ["Contributing", `${REPO}/blob/main/CONTRIBUTING.md`],
      ["Report an issue", `${REPO}/issues`],
      ["MIT license", `${REPO}/blob/main/LICENSE`],
      ["Privacy", "/privacy"],
    ],
  },
  {
    title: "Examlytics Group",
    links: [
      ["The group", "https://examlytics.in/group"],
      ["Examlytics", "https://examlytics.in"],
      ["AxiomPrep", "https://axiomprep.in"],
    ],
  },
];

const WORD = "BREAKIT".split("");

/**
 * Giant wordmark filled with one brand gradient that flows across the whole
 * word. Each letter clips its own slice of it, so the flow stays continuous
 * while letters near the cursor lift, tilt and grow.
 */
function Wordmark() {
  const wrap = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLSpanElement | null)[]>([]); // layout boxes, never transformed
  const letters = useRef<(HTMLSpanElement | null)[]>([]); // painted glyphs, transformed
  const [geo, setGeo] = useState({ width: 1000, lefts: [] as number[] });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setGeo({ width: el.clientWidth, lefts: slots.current.map((slot) => slot?.offsetLeft ?? 0) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!wrap.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = wrap.current.getBoundingClientRect();
    const sigma = box.width / 9;
    slots.current.forEach((slot, i) => {
      const el = letters.current[i];
      if (!slot || !el) return;
      const r = slot.getBoundingClientRect();
      const d = e.clientX - (r.left + r.width / 2);
      const k = Math.exp(-(d * d) / (2 * sigma * sigma)); // 0..1 falloff
      el.style.transform = `translateY(${-k * box.height * 0.2}px) rotate(${(d / sigma) * -k * 6}deg) scale(${1 + k * 0.1})`;
    });
  }

  function reset() {
    letters.current.forEach((el) => {
      if (el) el.style.transform = "";
    });
  }

  function pop(i: number) {
    const el = letters.current[i];
    if (!el) return;
    const rest = el.style.transform || "none";
    el.animate(
      [
        { transform: rest },
        { transform: "translateY(-24%) rotate(-12deg) scale(1.3)" },
        { transform: "translateY(5%) rotate(5deg) scale(0.95)" },
        { transform: rest },
      ],
      { duration: 650, easing: "cubic-bezier(.34,1.56,.64,1)" },
    );
  }

  return (
    <div
      ref={wrap}
      className="wordmark"
      role="img"
      aria-label="BreakIt"
      onPointerMove={move}
      onPointerLeave={reset}
      style={{ "--word-width": `${geo.width}px` } as React.CSSProperties}
    >
      {WORD.map((letter, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          ref={(el) => {
            slots.current[i] = el;
          }}
          initial={{ opacity: 0, y: "50%" }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: i * 0.06, ease: EASE }}
        >
          <span
            ref={(el) => {
              letters.current[i] = el;
            }}
            className="glyph"
            onClick={() => pop(i)}
            style={{ backgroundPosition: `calc(var(--flow) - ${geo.lefts[i] ?? 0}px) 0` }}
          >
            {letter}
          </span>
        </motion.span>
      ))}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div aria-hidden className="stripe">
        <i />
        <i />
      </div>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Image src="/brand/breakit-logo-light.svg" alt="BreakIt, by Examlytics Group" width={220} height={65} unoptimized />
            <p>
              Adversarial test design for problem setters. An open source project by the Examlytics Group of
              Companies.
            </p>
            <a className="foot-mail" href="mailto:hello@examlytics.in">
              <Mail size={16} /> hello@examlytics.in
            </a>
            <div className="foot-actions">
              <Link href="/login" className="button small">
                Start breaking
              </Link>
              <a href="#try" className="button small outline">
                Try the playground
              </a>
            </div>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.links.map(([name, href]) => (
                  <li key={name}>
                    <Link href={href}>
                      {name}
                      <ArrowUpRight size={12} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="foot-base">
          <p>© {new Date().getFullYear()} Examlytics Group of Companies. All rights reserved.</p>
          <p>Made in India, for every problem setter.</p>
          <a href="#top">
            Back to top <ArrowUp size={14} />
          </a>
        </div>
        <Wordmark />
      </div>
    </footer>
  );
}
