<p align="center"><img src="public/brand/breakit-logo-light.svg" alt="BreakIt, by Examlytics Group" width="380"></p>

<p align="center">
  <b>We test your tests</b><br>
  HOLOCRON 2026, Problem Statement 4
</p>

<p align="center">
  <a href="https://breakit.examlytics.in"><img src="https://img.shields.io/badge/live_demo-breakit.examlytics.in-f7931e?style=for-the-badge" alt="Live demo"></a>
</p>

<p align="center">
  <a href="https://github.com/sbktckp/BreakIt/actions/workflows/ci.yml"><img src="https://github.com/sbktckp/BreakIt/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2e7d8f" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/node-22%2B-0f2d46" alt="Node 22+">
</p>

<p align="center">
  <a href="https://breakit.examlytics.in"><img src="docs/screenshot.png" alt="The BreakIt home page" width="820"></a>
</p>

BreakIt is a tool for competitive programming **problem setters**. It finds the
wrong solutions your test data would let through, and gives you a small input
that breaks them. It does not write or suggest solutions for contestants.

**Contents:** [Problem statement](#problem-statement) ·
[The idea](#the-idea-in-one-picture) ·
[Results](#results-on-the-demo-problems) ·
[How it works](#how-it-works) ·
[Coverage](#the-problem-statement-point-by-point) ·
[Features](#what-you-can-do) ·
[Architecture](#architecture) ·
[Run it](#run-it-locally) ·
[Limits](#limits)

## Problem statement

> ### 4. Adversarial Test Design and Offline Solution Validation Framework
>
> Develop an advanced adversarial testing platform that helps competitive
> programming problem setters evaluate the reliability of their intended
> solutions and identify weaknesses in their test datasets before publication.
>
> Conventional testing often verifies a solution against predefined examples and
> manually constructed edge cases. However, these tests may fail to expose
> incorrect assumptions, overlooked boundary conditions or implementation errors
> in alternative approaches.
>
> The proposed system must analyse the intended algorithm and identify likely
> incorrect approaches based on common misconceptions and weaknesses in
> algorithmic reasoning.
>
> Using this analysis, it should generate targeted adversarial test cases
> designed to distinguish the intended approach from incorrect implementations.
> It must also support offline execution and comparison of the intended solution
> against candidate implementations, identify mismatches, and minimise failing
> inputs to produce smaller, easier-to-understand counterexamples.
>
> The challenge is to build a reliable testing framework that does not merely
> generate large random datasets, but systematically evaluates the strength of
> test cases and explains which incorrect assumption each test is designed to
> expose.

*HOLOCRON 2026. Theme: building AI and technology that strengthens the
competitive programming ecosystem without enabling cheating.*

## The idea in one picture

```mermaid
flowchart LR
    W["Wrong solution"]
    W --> A["Weak tests<br>(only the sample)"]
    W --> B["BreakIt tests<br>(groups aimed at mistakes)"]
    A --> C["Accepted<br>the bug goes unnoticed"]
    B --> D["Rejected<br>with a small input that shows why"]

    classDef bad fill:#fde8e8,stroke:#c0392b,color:#7b1f15
    classDef good fill:#e6f6ec,stroke:#1e8449,color:#14532d
    class A,C bad
    class B,D good
```

## Results on the demo problems

How many wrong solutions each test set rejects, from the recorded runs in
[`src/data/reports.json`](src/data/reports.json):

| Problem | Sample test only | BreakIt tests |
|---|---|---|
| Maximum Subarray Sum | 🟩⬜⬜⬜ 1 of 4 | 🟩🟩🟩🟩 **4 of 4** |
| Minimum Coins | ⬜⬜⬜ 0 of 3 | 🟩🟩🟩 **3 of 3** |
| Activity Selection | 🟩⬜⬜ 1 of 3 | 🟩🟩🟩 **3 of 3** |
| **Total** | **2 of 10** | **10 of 10** |

The wrong solutions are written by hand, one per mistake.

## How it works

```mermaid
flowchart TD
    IN["<b>You give</b><br>intended solution, input format,<br>candidate solutions"]
    IN --> G["<b>1. Generate</b><br>seeded test groups,<br>each aimed at one kind of mistake"]
    G --> V{"Inside the<br>constraints?"}
    V -- "no" --> X["Dropped"]
    V -- "yes" --> R["<b>2. Compare</b><br>run intended and candidates<br>on the same input"]
    R --> M{"Same<br>output?"}
    M -- "yes" --> P["Candidate passes this test"]
    M -- "no" --> S["<b>3. Shrink</b><br>cut the input while it<br>still fails the same way"]
    P --> K["<b>4. Score</b><br>kill matrix, counterexamples,<br>surviving solutions"]
    S --> K
```

A crash or a timeout also counts as a failure. A solution that is only too slow
keeps its original large input, because the size is the point.

### Each test group targets one kind of mistake

Some examples from the demo problems:

```mermaid
flowchart LR
    t1["All negative"] --> m1["Assumes the answer is never below zero"]
    t2["Extreme values"] --> m2["32-bit overflow"]
    t3["Greedy trap"] --> m3["Assumes the largest coin is always right"]
    t4["Touching ends"] --> m4["Uses the wrong comparison at a boundary"]
    t5["Max size"] --> m5["Too slow"]
```

For your own problem, BreakIt builds thirteen groups from the input format:
random small, minimum size, lowest values, highest values, all equal, sorted,
reverse sorted, two values, around zero, mixed extremes, alternating signs,
medium random and max size.

If a solution survives all of them, a **deep search** tries up to 800 further
random inputs against it. The intended solution is run twice on every input, so
an answer that changes between runs is never used to judge anyone.

### The kill matrix

It shows which test group caught which solution. This is the recorded one for
Maximum Subarray Sum (✅ passed, ❌ caught):

| Wrong solution | Sample only | Random small | Single element | All negative | Extreme values | Max size |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Starts best at 0 | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ |
| 32-bit overflow | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Quadratic brute force | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Total or max element | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ |

A row with no ❌ is a wrong solution your tests would accept.

### A shrunk counterexample

"Total or max element" assumes the best segment is either one element or the
whole array. The shrinker cut its failing input down to this:

```mermaid
flowchart LR
    A["Failing test from a generator<br>24 characters"] -- "shrink" --> B["Input of 9 characters<br><b>n = 3</b><br><b>-1 1 1</b>"]
    B --> C["Intended prints <b>2</b>"]
    B --> D["Candidate prints <b>1</b>"]
```

## The problem statement, point by point

✅ covered · 🟡 partly covered

| Expected capability | | How BreakIt does it |
|---|:-:|---|
| Intended solution analysis | 🟡 | The demo problems have hand-written assumptions. For your own problem, optional Gemini suggestions read your solution. BreakIt does not analyse the algorithm by itself. |
| Incorrect approach modelling | ✅ | Named wrong solutions, each with its misconception. You can submit your own, and AI can suggest up to three. |
| Targeted adversarial generation | ✅ | Seeded test groups, each aimed at one kind of mistake. |
| Constraint compliance | ✅ | A validator drops every input outside the stated limits, also while shrinking. |
| Offline differential validation | ✅ | All solutions run on the same inputs in a sandbox with the network off. |
| Failure minimisation | ✅ | Delta debugging on wrong answers, crashes and oversized output. |
| Misconception reporting | ✅ | Every test group and wrong solution says which mistake it is about. |
| Stress-testing support | ✅ | A max-size group, with arrays up to 200,000 elements. |
| Test effectiveness reporting | ✅ | Score against the sample alone, kill matrix and the solutions that survived. |

Every AI suggestion is compiled and run like any other solution, so a suggestion
is never trusted without being executed.

## What you can do

| | Sign-in |
|---|---|
| Attack a wrong solution in the browser, by hand or with an automatic search | No |
| Explore recorded kill matrices for three demo problems | No |
| Run your own C++ against your own intended solution and input format | Google |
| Download the tests as `.in` / `.out` files, with the shrunk counterexamples | Google |
| Share a report by link | Google to create, anyone to read |

### Input format

One value per line. A length or bound can name an earlier `int`.

    int n 1 100000
    array a n -1000000000 1000000000

## Architecture

```mermaid
flowchart LR
    U["Browser<br>(the playground runs here)"] --> N["Next.js on Vercel"]
    N <--> S[("Supabase<br>Google sign-in, reports,<br>row level security")]
    N -. "optional" .-> AI["Gemini<br>wrong-solution ideas"]
    N --> E["Vercel Sandbox<br>fresh microVM for each run, network off<br>engine bundle and g++"]
```

One run, from click to report:

```mermaid
sequenceDiagram
    actor Setter
    participant App as Next.js API
    participant DB as Supabase
    participant Box as Sandbox
    Setter->>App: Solutions and input format
    App->>DB: Check sign-in and hourly limit
    App->>Box: Create a microVM and install g++
    App->>Box: Turn the network off, then send the job
    Box->>Box: Generate, compare, shrink, score
    Box-->>App: Report
    App->>Box: Stop the microVM
    App->>DB: Save the report
    App-->>Setter: Report and share link
```

| Path | Contents |
|---|---|
| `src/engine/` | Generators, runner, shrinker, analysis |
| `src/lib/` | Sandbox, auth, request limits, playground, zip export |
| `src/app/` | Pages and API routes |
| `supabase/migrations/` | Table, policies and the shared-report function |
| `tests/` | Engine, format parser, playground, export |

The demo problems also have brute-force oracles, used by the test suite to check
the reference solutions.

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
