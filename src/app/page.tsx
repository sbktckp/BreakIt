import { Binary, Crosshair, Gauge, Scissors, Sigma, Split, Timer, Wand2 } from "lucide-react";
import Link from "next/link";
import { Explorer, type DemoRecord } from "@/components/Explorer";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Magnetic, Motion, Reveal } from "@/components/landing/motion";
import { Playground } from "@/components/landing/Playground";
import reports from "@/data/reports.json";
import "./landing.css";

const records = reports as unknown as DemoRecord[];

const STEPS = [
  [Wand2, "Generate", "Targeted inputs, each group aimed at one mistake: overflow, greedy choices, boundaries, slow code."],
  [Split, "Compare", "The intended solution and every wrong one run on the same inputs. Real verdicts, not guesses."],
  [Scissors, "Shrink", "Each failing input is cut down to a small counterexample you can read at a glance."],
  [Gauge, "Score", "See how many wrong solutions your tests catch, and which ones still slip through."],
] as const;

const CATCHES = [
  [Sigma, "Integer overflow", "Values pushed to the limits of the constraints."],
  [Crosshair, "Wrong greedy", "Inputs built so that the obvious choice is the wrong one."],
  [Binary, "Boundary cases", "Single elements, zero, all-negative, touching ends."],
  [Timer, "Too slow", "Maximum-size inputs that expose quadratic and exponential code."],
] as const;

const sum = (key: "sampleOnly" | "all" | "total") => records.reduce((n, r) => n + r.report.score[key], 0);

/** Every number here comes from the recorded runs shown further down. */
const STATS = [
  [`${sum("sampleOnly")}/${sum("total")}`, "wrong solutions caught by the sample tests"],
  [`${sum("all")}/${sum("total")}`, "caught by the generated tests"],
  [String(records.length), "demo problems with full kill matrices"],
  ["0", "sign-ups needed to try the playground"],
] as const;

const FAQ = [
  ["Does BreakIt solve problems for contestants?", "No. It is a tool for problem setters to use before publication. It does not write or suggest solutions for contestants."],
  ["If every test passes, is my solution correct?", "Not necessarily. Passing every generated test is strong evidence, not a proof."],
  ["Where does my code run?", "In a fresh sandbox microVM for each run, with networking turned off. It never runs on the web server."],
  ["Which input formats work?", "Integers and integer arrays, one value per line. Graphs, strings and several test cases per file are not supported yet."],
  ["Can I take the tests with me?", "Yes. Sign in, run your problem and download the tests as .in and .out files, along with the shrunk counterexamples."],
  ["Are there limits?", "15 runs per user per hour, and code up to 50,000 characters."],
] as const;

export default function Landing() {
  return (
    <Motion>
      <Header />
      <main>
        <Hero title={records[0].title} report={records[0].report} />

        <ul className="stats wrap">
          {STATS.map(([value, label]) => (
            <li key={label}>
              <b>{value}</b>
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <section id="try" className="dark">
          <div className="page">
            <Reveal>
              <h2 className="demo-title">Break one yourself</h2>
              <p className="muted center">No account needed. Write a test that a wrong solution fails.</p>
            </Reveal>
            <Playground />
          </div>
        </section>

        <section id="how" className="wrap section">
          <Reveal>
            <p className="eyebrow center">How it works</p>
            <h2 className="center">From “looks fine” to proven weak spots</h2>
          </Reveal>
          <ol className="steps">
            {STEPS.map(([Icon, title, text], i) => (
              <li key={title}>
                <Reveal delay={i * 0.08} className="card-light">
                  <span className="step-icon">
                    <Icon size={20} />
                  </span>
                  <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section id="catches" className="wrap section">
          <Reveal>
            <p className="eyebrow center">What it catches</p>
            <h2 className="center">The mistakes that slip past sample tests</h2>
          </Reveal>
          <ul className="catches">
            {CATCHES.map(([Icon, title, text], i) => (
              <li key={title}>
                <Reveal delay={i * 0.08} className="card-light side">
                  <Icon size={22} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section id="demo" className="dark">
          <div className="page">
            <Reveal>
              <h2 className="demo-title">Real results, recorded from the engine</h2>
              <p className="muted center">Pick a problem and see which test group caught which mistake.</p>
            </Reveal>
            <Explorer records={records} />
          </div>
        </section>

        <section id="faq" className="wrap section faq">
          <Reveal>
            <p className="eyebrow center">Questions</p>
            <h2 className="center">Before you break something</h2>
          </Reveal>
          {FAQ.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>

        <section className="cta">
          <div aria-hidden className="glow glow-a" />
          <Reveal>
            <h2>We test your tests.</h2>
            <p>
              BreakIt works for problem setters before publication. It does not solve problems for
              contestants. Passing every generated test is strong evidence, not a proof.
            </p>
            <Magnetic>
              <Link href="/login" className="button">
                Continue with Google
              </Link>
            </Magnetic>
          </Reveal>
        </section>
      </main>

      <Footer />
    </Motion>
  );
}
