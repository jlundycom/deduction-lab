# Deduction Lab

This repository contains a finite-domain puzzle engine and a React playground
for trying puzzles and inspecting solver results. Read the root README for
setup and `src/engine/README.md` for puzzle semantics.

## Architecture

- Keep `src/engine` independent of React, the DOM, browser storage and Node
  globals. Expose public operations through `src/engine/index.ts`.
- Validate JSON with Zod in `schema.ts` before solving. Check all references,
  including unused statements. Reject cycles in version 1.
- Keep expression semantics in `evaluator.ts`. Cache statement results only
  within a single complete assignment.
- Count distinct objective answers separately from satisfying assignments.
  Compare ordered answers element by element. The expected answer is a test
  assertion and must never constrain the search.
- Keep attempts, clue marks and reset behavior in the UI. Preserve the
  original puzzle data when players reorder steps.

## Changes and tests

- Follow the existing TypeScript style. When extending the format, update
  the schema, evaluator or solver, documentation and relevant Vitest cases
  together. Preserve existing version 1 puzzles.
- Keep samples small enough for exhaustive search. Check that the written
  clues match the constraints and that the intended answer is unique.
  Register playable samples in `src/App.tsx`.
- Run `npm run check` for lint, project and standalone engine type checks,
  and Vitest. Run `npm run build` to verify the production bundle after UI
  or build changes. In PowerShell, use `npm.cmd` if script execution is blocked.
- For interactive changes, exercise the affected controls, reset and puzzle
  switching with `npm run dev` when possible. Report any unverified behavior.
