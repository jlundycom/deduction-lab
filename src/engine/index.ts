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

export type Answer = Value | string[]

export function sameAnswer(a: Answer, b: Answer): boolean {
  if (!Array.isArray(a) || !Array.isArray(b)) return a === b
  return a.length === b.length && a.every((step, i) => step === b[i])
}

export function runTest(input: unknown) {
  const puzzle = puzzleSchema.parse(input)
  const assignments: Assignment[] = []
  const result = enumerate(puzzle, assignments)
  const passed = puzzle.test
    ? result.status === 'unique' && sameAnswer(result.answers[0], puzzle.test.expected)
    : undefined
  return { ...result, assignments, passed }
}

function enumerate(puzzle: Puzzle, assignments?: Assignment[]) {
  const statements = new Map(puzzle.statements.map(s => [s.id, s.expression]))
  const current = new Map<string, Value>()
  const answers = new Map<string, Answer>()
  const { objective } = puzzle
  const steps = new Set(typeof objective === 'string' ? [] : objective.order)
  const occupied = new Set<Value>()
  let assignmentCount = 0
  let uniqueAssignment: Assignment | undefined

  function search(index: number): void {
    if (index < puzzle.variables.length) {
      const variable = puzzle.variables[index]
      const isStep = steps.has(variable.id)
      for (const value of variable.domain) {
        if (isStep && occupied.has(value)) continue
        if (isStep) occupied.add(value)
        current.set(variable.id, value)
        search(index + 1)
        if (isStep) occupied.delete(value)
      }
      return
    }
    const evaluate = createEvaluator(current, statements)
    if (!puzzle.constraints.every(evaluate)) return
    assignmentCount++
    assignments?.push(new Map(current))
    uniqueAssignment = assignmentCount === 1 ? new Map(current) : undefined
    const answer = typeof objective === 'string'
      ? current.get(objective)!
      : [...steps].sort((a, b) => Number(current.get(a)) - Number(current.get(b)))
    answers.set(JSON.stringify(answer), answer)
  }
  search(0)
  const status: 'inconsistent' | 'unique' | 'ambiguous' =
    answers.size === 0 ? 'inconsistent' : answers.size === 1 ? 'unique' : 'ambiguous'
  return { status, assignmentCount, uniqueAssignment, answers: [...answers.values()] }
}

export function validatePuzzle(input: unknown) {
  const result = puzzleSchema.safeParse(input)
  if (!result.success) return { valid: false, status: 'invalid', issues: result.error.issues } as const
  const solution = enumerate(result.data)
  return { valid: solution.status === 'unique', ...solution }
}
