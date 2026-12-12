<p><img src="public/brand/breakit-logo-light.svg" alt="BreakIt, by Examlytics Group" width="380"></p>

# BreakIt

**We test your tests, before contestants do.**
Live at [breakit.examlytics.in](https://breakit.examlytics.in).

Weak test data lets wrong solutions get Accepted. BreakIt helps problem setters
find that out before publishing: it generates targeted inputs, runs wrong
solutions against the intended one, shrinks every failure to a small
counterexample and scores how many wrong solutions the tests catch.

It is a tool for setters. It does not write or suggest solutions for contestants.

## What you can do

| | Sign-in |
|---|---|
| Attack a wrong solution in the browser, by hand or with an automatic search | No |
| Explore recorded kill matrices for three demo problems | No |
| Run your own C++ against your own intended solution and input format | Google |
| Download the tests as `.in` / `.out` files, with the shrunk counterexamples | Google |
| Share a report by link | Google to create, anyone to read |

## Input format

One value per line. A length or bound can name an earlier `int`.

    int n 1 100000
    array a n -1000000000 1000000000

## How it works

1. **Generate.** Seeded generators, each aimed at one kind of mistake. A
   validator rejects anything outside the constraints.
2. **Compare.** The intended solution produces the expected output; every other
   solution runs on the same inputs.
3. **Shrink.** Delta debugging keeps cutting the failing input while it still
   fails the same way.
4. **Score.** A kill matrix shows which test group caught which solution.

The demo problems also have brute-force oracles, used by the test suite to check
the reference solutions.

## Architecture

    Browser ── Next.js on Vercel ── Supabase (Google auth, reports, row level security)
                     │
                     └── Vercel Sandbox: a fresh microVM per run, network off
                             └── engine bundle + g++

| Path | Contents |
|---|---|
| `src/engine/` | Generators, runner, shrinker, analysis |
| `src/lib/` | Sandbox, auth, request limits, playground, zip export |
| `src/app/` | Pages and API routes |
| `supabase/migrations/` | Table, policies and the shared-report function |
| `tests/` | Engine, format parser, playground, export |

## Run it locally

Needs Node 22+ and `g++` on your PATH.

    npm install
    npm run dev      # http://localhost:3000
    npm test

The pages and the playground work as they are. Running submitted code needs a
linked Vercel project for the sandbox: `vercel link`, then `vercel env pull`.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Optional. Adds AI-suggested wrong solutions for custom problems. |
| `GEMINI_MODEL` | Optional. Defaults to `gemini-flash-latest`. |

To use your own Supabase project, change `src/lib/supabase/config.ts`, apply
`supabase/migrations/` and enable the Google provider.

## Limits

- Passing every test is evidence, not a proof of correctness.
- Custom inputs are integers and integer arrays. Graphs, strings and several
  test cases per file are not supported yet.
- Output is compared token by token, ignoring whitespace, so problems with many
  valid answers need a checker, which is not supported yet.
- 15 runs per user per hour; code up to 50,000 characters.
- Very large stress inputs are not included in the download.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every change goes through a pull request
with lint, type check, tests and build.

## License

[MIT](LICENSE) © 2026 Examlytics Group of Companies. The BreakIt and Examlytics
names and logos are not covered by the license.
