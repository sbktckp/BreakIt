import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy | BreakIt" };

export default function Privacy() {
  return (
    <main className="wrap section">
      <p>
        <Link href="/">← BreakIt</Link>
      </p>
      <h1>Privacy policy</h1>
      <p>Last updated 12 December 2026. BreakIt is an open source project of Examlytics Group of Companies.</p>

      <h2>What we collect</h2>
      <ul>
        <li>When you sign in with Google: your name, email address and profile picture, used only to identify your account.</li>
        <li>
          For each run: the time, the problem title and the resulting report, which holds test inputs, outputs, verdicts and
          any compiler messages.
        </li>
        <li>Cookies that keep you signed in. There is no advertising or analytics tracking.</li>
      </ul>

      <h2>Your code</h2>
      <p>
        Code you submit is compiled and run in a temporary, network-isolated machine (Vercel Sandbox) that is discarded
        after the run. We do not store your source files, though compiler messages in a report can quote lines from them.
      </p>
      <p>
        If you tick the option for AI-suggested wrong solutions, your input format and intended solution are sent to
        Google Gemini to generate them. Leave it unticked for unpublished problems you do not want to send.
      </p>

      <h2>Who else processes it</h2>
      <p>Supabase (accounts and reports), Vercel (hosting and sandboxes) and Google (sign-in, and Gemini if you opt in). We do not sell data.</p>

      <h2>Sharing and deletion</h2>
      <p>
        Reports are private until you choose to share one; anyone with the link can then read it. To have your account and
        reports deleted, ask through <a href="https://examlytics.in">examlytics.in</a> or open an issue on{" "}
        <a href="https://github.com/sbktckp/BreakIt/issues">GitHub</a> (do not post personal details there).
      </p>
    </main>
  );
}
