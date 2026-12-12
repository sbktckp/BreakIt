import Image from "next/image";
import { Explorer, type DemoRecord } from "@/components/Explorer";
import reports from "@/data/reports.json";

export default function Home() {
  return (
    <main className="page">
      <header>
        <h1>
          <Image
            className="logo"
            src="/brand/breakit-logo-dark.svg"
            alt="BreakIt, by Examlytics Group"
            width={460}
            height={136}
            priority
            unoptimized
          />
        </h1>
        <p className="tagline">We test your tests, before contestants do.</p>
        <p className="muted">
          A weak test set lets wrong solutions pass. Below are recorded runs of the BreakIt engine on
          three demo problems. Testing your own code is coming next.
        </p>
      </header>
      <Explorer records={reports as unknown as DemoRecord[]} />
      <footer>
        <a href="https://github.com/sbktckp/BreakIt">Open source on GitHub</a> · © 2026 Examlytics
        Group of Companies
      </footer>
    </main>
  );
}
