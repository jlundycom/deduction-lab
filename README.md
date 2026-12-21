# Deduction Lab

Deduction Lab is a local playground for writing and solving small logic puzzles.
The React interface lets you try a deduction. A standalone TypeScript engine
checks every possible assignment against the puzzle rules.

See the [cloud development guide](docs/cloud-development.md) for environment
setup, branch conventions, CI and the required human review before merging.

## Run locally

In VS Code, open **Run and Debug**, choose **Run Deduction Lab**, and press
**F5**. The launch configuration starts the Vite server on port 5173 and opens
Microsoft Edge with the app. Stop debugging to close the browser session. The
dedicated server terminal can be stopped separately with Ctrl+C.

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Stop the server with Ctrl+C.

## Try a puzzle

Choose a puzzle from the menu. Tap a clue to cycle through **True**, **False**
and **?**. These marks are private scratch work and have no effect on the
solver. Choose an answer and select **Check answer**. Resetting or changing
puzzles clears the current attempt.

| Puzzle | What to explore |
| --- | --- |
| [The missing compass](src/engine/samples/lockers.json) | One plaque refers to another. Exactly one plaque tells the truth. |
| [Bells at dusk](src/engine/samples/bells.json) | Can you work out the bell count without knowing the weather? |
| [Harbor lights](src/engine/samples/lantern.json) | Combine an either-or statement with a report about fog. |
| [The signal station](src/engine/samples/signals.json) | Use the arrows to arrange four tasks, then select **Check order**. |

Open **Engine diagnostics** and select **Run test** to compare the solver's
answer with the expected answer stored in the sample. **Show solutions**
reveals every valid assignment. **View puzzle JSON** includes the answer key.

Try running diagnostics on *Bells at dusk*. The test passes with two valid
assignments because both agree on the bell count. A unique answer only
requires agreement on the objective variable.

## Change a puzzle

1. Copy a [sample JSON file](src/engine/samples) and give it a new title.
2. Write the rules, clues and question in `problem`. Encode the logic separately
   in `variables`, `statements` and `constraints`. The engine does not interpret prose.
3. For a single answer, set `objective` to a variable ID and `test.expected` to a value in its domain.
   For a sequence, follow the [ordering guide](src/engine/README.md#ordering-puzzles).
4. Import the file in [App.tsx](src/App.tsx) and add it to `samples`.
   Add a test in [solver.test.ts](src/engine/solver.test.ts) and run the checks below.

The [engine guide](src/engine/README.md) covers the version 1 JSON format,
operators, reference validation and solver API. The engine has no React or DOM
dependency. Keep domains small because the solver tries every combination.
Cyclic statement references are rejected.

## Development checks

| Command | Purpose |
| --- | --- |
| `npm test` | Run the engine tests and initial React rendering check |
| `npm run lint` | Run Oxlint |
| `npx tsc -p tsconfig.engine.json` | Type-check the engine without browser or Node globals |
| `npm run build` | Type-check the project and build the app into `dist/` |
| `npm run preview` | Serve the latest build locally |
