import { expect, it } from 'vitest'
import { puzzleSchema, runTest, solve, validatePuzzle } from './index'
import puzzle from './samples/signals.json'

it('solves the whole sequence independently of the answer key', () => {
  expect(runTest(puzzle)).toMatchObject({
    passed: true, assignmentCount: 1, answers: [puzzle.test.expected],
  })
  expect(runTest({ ...puzzle, test: { expected: puzzle.objective.order } }).passed).toBe(false)
})

it('enumerates permutations and distinguishes adjacency from precedence', () => {
  const [adjacent, before] = puzzle.constraints
  const count = (constraints: unknown[]) => solve({ ...puzzle, constraints }).assignmentCount
  expect(count([])).toBe(24)
  expect(count([before])).toBe(12)
  expect(count([adjacent])).toBe(6)
  expect(validatePuzzle({ ...puzzle, constraints: [before] }).status).toBe('ambiguous')
  expect(count([before, { ...before, first: before.second, second: before.first }])).toBe(0)
})

it('counts one order across distinct background assignments', () => {
  const variables = [...puzzle.variables, { id: 'rain', domain: [true, false] }]
  expect(runTest({ ...puzzle, variables })).toMatchObject({
    passed: true, status: 'unique', assignmentCount: 2,
  })
})

it('rejects invalid position domains, references and repeated steps', () => {
  const [a, b] = puzzle.objective.order
  for (const patch of [
    { objective: { order: [a, b, a, b] } },
    { constraints: [{ op: 'before', first: a, second: 'unknown' }] },
    { test: { expected: [a, b, a, b] } },
    { variables: [{ id: a, domain: [0] }, ...puzzle.variables.slice(1)] },
  ]) expect(puzzleSchema.safeParse({ ...puzzle, ...patch }).success).toBe(false)
})

it('validates puzzle-defined annotation tags without affecting solutions', () => {
  const expected = runTest(puzzle).answers
  expect(puzzleSchema.safeParse(puzzle).success).toBe(true)
  expect(runTest({ ...puzzle, problem: { ...puzzle.problem, annotations: {
    instruction: 'Try a different set of tags', tags: ['Beginning', 'End'],
  } } }).answers).toEqual(expected)
  expect(puzzleSchema.safeParse({ ...puzzle, problem: { ...puzzle.problem, annotations: {
    instruction: 'Mark clues', tags: ['Early', 'Early'],
  } } }).success).toBe(false)
})
