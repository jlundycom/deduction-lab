import { createEvaluator, type Assignment } from './evaluator'
import { puzzleSchema, type Puzzle, type Value } from './schema'

export { expressionSchema, puzzleSchema } from './schema'
export type { Expression, Puzzle, Value } from './schema'
export type { Assignment } from './evaluator'

export type PlayerAnnotations = {
  notes: string
  crossedOut: ReadonlyMap<string, ReadonlySet<Value>>
}

export function solve(input: unknown) {
  return enumerate(puzzleSchema.parse(input))
}

export function runTest(input: unknown) {
  const puzzle = puzzleSchema.parse(input)
  const assignments: Assignment[] = []
  const result = enumerate(puzzle, assignments)
  const passed = puzzle.test
    ? result.status === 'unique' && result.answers[0] === puzzle.test.expected
    : undefined
  return { ...result, assignments, passed }
}

function enumerate(puzzle: Puzzle, assignments?: Assignment[]) {
  const statements = new Map(puzzle.statements.map(s => [s.id, s.expression]))
  const current = new Map<string, Value>()
  const answers = new Set<Value>()
  let assignmentCount = 0
  let uniqueAssignment: Assignment | undefined

  function search(index: number): void {
    if (index < puzzle.variables.length) {
      const variable = puzzle.variables[index]
      for (const value of variable.domain) {
        current.set(variable.id, value)
        search(index + 1)
      }
      return
    }
    const evaluate = createEvaluator(current, statements)
    if (!puzzle.constraints.every(evaluate)) return
    assignmentCount++
    assignments?.push(new Map(current))
    uniqueAssignment = assignmentCount === 1 ? new Map(current) : undefined
    answers.add(current.get(puzzle.objective)!)
  }
  search(0)
  const status: 'inconsistent' | 'unique' | 'ambiguous' =
    answers.size === 0 ? 'inconsistent' : answers.size === 1 ? 'unique' : 'ambiguous'
  return { status, assignmentCount, uniqueAssignment, answers: [...answers] }
}

export function validatePuzzle(input: unknown) {
  const result = puzzleSchema.safeParse(input)
  if (!result.success) return { valid: false, status: 'invalid', issues: result.error.issues } as const
  const solution = enumerate(result.data)
  return { valid: solution.status === 'unique', ...solution }
}
