"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { name: "Try it", href: "#try" },
  { name: "How it works", href: "#how" },
  { name: "Catches", href: "#catches" },
  { name: "Demo", href: "#demo" },
  { name: "FAQ", href: "#faq" },
  { name: "GitHub", href: "https://github.com/sbktckp/BreakIt" },
];

export function Header() {
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });
  return (
    <header className="pill">
      <motion.div aria-hidden className="progress" style={{ scaleX: fill }} />
      <Link href="/" className="brand">
        <Image src="/brand/breakit-symbol.svg" alt="" width={28} height={28} unoptimized />
        BreakIt
      </Link>
      <nav className="segment" aria-label="Main">
        {LINKS.map((link) => (
          <a key={link.name} href={link.href}>
            {link.name}
          </a>
        ))}
      </nav>
      <Link href="/login" className="button small light">
        Sign in
      </Link>
    </header>
  );
}
