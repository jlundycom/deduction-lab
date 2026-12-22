# Puzzle engine

Import the public API from `src/engine/index.ts`. The engine consumes parsed JSON
and uses only ECMAScript and Zod. Run `npx tsc -p tsconfig.engine.json` to check
the engine without DOM or ambient Node types. Run `npm test` from the project root.

```ts
import { validatePuzzle } from './src/engine'
import puzzle from './src/engine/samples/bells.json'

const result = validatePuzzle(puzzle)
if (result.valid) console.log(result.answers) // [2]
```

## Version 1

See [Lockers](samples/lockers.json) for named statements,
[Bells](samples/bells.json) for an unconstrained variable and
[Lantern](samples/lantern.json) for Boolean logic.

A puzzle requires numeric `version` 1, a nonempty `title`, a nonempty
`variables` array, `statements` and `constraints` arrays, and an `objective`
naming one variable or a sequence of steps. IDs are trimmed, case-sensitive and unique within each
namespace. Each variable has an `id` and a nonempty `domain` of distinct
strings, finite numbers or booleans. Mixed domains are allowed.

Each statement has an `id` and an `expression`. Statements define reusable
predicates. Only the constraints must all evaluate to true. An empty constraint
list accepts every assignment.

| op | Fields | Meaning |
| --- | --- | --- |
| eq | left, right | Strict equality of literals or variable terms such as `{"variable":"lit"}` |
| not | arg | Negate one expression |
| and, or | args | All or any of a nonempty expression list |
| xor | left, right | Exactly one expression is true |
| implies | left, right | False only for a true premise and false conclusion |
| exactly | count, args | Exactly this many list entries are true, counting duplicates |
| ref | statement | Truth of a named statement |

`schema.ts` rejects unknown fields, unsupported operations and dangling references
before evaluation. Depth-first traversal checks even unused statements and
unreachable branches. An edge back to an active statement signals a cycle.
Forward references and shared dependencies are allowed.

## Ordering puzzles

In [The signal station](samples/signals.json), each task ID doubles as its display
label. Set `objective.order` to the starting arrangement of at least two distinct
task IDs. Each task variable's domain lists allowed integer positions from 1 to
the number of tasks. The solver skips occupied positions during search.

- `{"op":"before","first":"A","second":"B"}` allows other tasks between A and B.
- `{"op":"immediatelyBefore","first":"A","second":"B"}` requires B in the next position.

Both operands must be tasks in the order. Each answer is an array of task IDs
from first to last. Set `test.expected` to the full correct sequence. Variables
outside the order can vary without changing that answer. With unrestricted
domains the solver visits N! arrangements, so keep the task list short.

## Solving and validation

`solve(input)` throws a Zod error for invalid input. It enumerates the Cartesian
product in declaration order. Each complete assignment gets a fresh evaluator
and statement cache in `evaluator.ts`. Search time scales with the product of
domain sizes times the cost of checking the expressions. Use small puzzles.
The solver retains the distinct objective values and a snapshot only while
there is exactly one solution.

- `assignmentCount` counts complete solutions. `uniqueAssignment` is a Map
  only when that count is one.
- `answers` contains distinct objective values. Zero, one and several values
  give statuses `inconsistent`, `unique` and `ambiguous` respectively.
- `validatePuzzle(input)` returns `invalid` with Zod issues for malformed input.
  Otherwise it includes the solver result. Only a unique answer makes
  `valid` true. In Bells either weather value works.

Keep `PlayerAnnotations` in separate caller-owned state. Notes and crossed-out
values never change domains or constraints.

The optional `problem.annotations` object defines an `instruction` and a list
of distinct `tags` for the clue buttons. The UI always includes `?` as the
unmarked state, followed by the configured tags. Without this object it uses
True and False. These labels are player notes and never enter the solver.

## Future recursive statements

A new format version could give each cyclic statement a Boolean variable
and constrain it to equal its defining expression. Enumerate simultaneous
fixed points for each domain assignment. A self-negating statement has no
fixed point and a self-affirming one has two. Define whether multiple fixed
points count as separate solutions before enabling this semantics. Version 1
rejects both cases.

## Browser lab

Run `npm run dev` and open the printed URL. Select a sample, cycle clue
marks, then choose and check an answer. Switching samples or resetting
clears the attempt. Marks never affect the solver.

Version 1 optionally accepts `problem` with rules, clues and a question,
and `test` with an expected objective value. The bundled samples supply both.
The prose is authored separately from the constraints. Keep them in sync.
The diagnostics panel calls `runTest`, which collects every satisfying
assignment for inspection. Use it for small puzzles only. It passes only
when one distinct answer exists and matches the expected value. Without
a test the pass flag is undefined. The answer key never filters solutions.
