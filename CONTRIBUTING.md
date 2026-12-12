# Contributing

## Setup

Needs Node 22+ and `g++` on your PATH.

    npm install
    npm run dev

## Workflow

1. Pick or open an issue.
2. Branch from `main`: `feat/…`, `fix/…`, `docs/…` or `chore/…`.
3. Use [Conventional Commits](https://www.conventionalcommits.org/), such as `fix(engine): handle empty input`.
4. Before pushing, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
5. Open a pull request and link the issue with `Closes #n`.

`main` is protected: every change goes through a pull request.

## Safety

`src/engine/runner.ts` executes arbitrary C++. Never call it from the web
server process; submitted code must run inside an isolated sandbox.
