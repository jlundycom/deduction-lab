import { expect, it } from 'vitest'
import { runTest, solve, validatePuzzle } from './index'
import lockers from './samples/lockers.json'
import bells from './samples/bells.json'
import lantern from './samples/lantern.json'

it('finds unique complete assignments', () => {
  expect(solve(lockers).answers).toEqual(['elm'])
  expect(solve(lantern).uniqueAssignment).toEqual(new Map([['lit', true], ['fog', false]]))
})

it('allows multiple assignments for one answer', () => {
  expect(solve(bells)).toEqual({
    status: 'unique', assignmentCount: 2, answers: [2], uniqueAssignment: undefined,
  })
})

it('keeps different primitive types distinct', () => {
  const domain = [false, 0, '0', true, 1, '1']
  expect(solve({ ...bells, test: undefined, variables: [{ id: 'bells', domain }], constraints: [] }).answers).toEqual(domain)
})

it('evaluates forward references per assignment', () => {
  const statements = [
    { id: 'first', expression: { op: 'ref', statement: 'second' } },
    { id: 'second', expression: lantern.constraints[1] },
  ]
  expect(solve({ ...lantern, statements, constraints: [{ op: 'ref', statement: 'first' }] }).assignmentCount).toBe(2)
})

it('validates all samples by objective uniqueness', () => {
  for (const puzzle of [bells, lockers, lantern]) expect(validatePuzzle(puzzle).valid).toBe(true)
})

it('distinguishes invalid, inconsistent and ambiguous puzzles', () => {
  expect(validatePuzzle({})).toMatchObject({ valid: false, status: 'invalid' })
  const constraints = [...lantern.constraints, { op: 'not', arg: lantern.constraints[1] }]
  expect(validatePuzzle({ ...lantern, constraints })).toMatchObject({
    valid: false, status: 'inconsistent', assignmentCount: 0, answers: [],
  })
  expect(validatePuzzle({ ...lantern, constraints: [] })).toMatchObject({
    valid: false, status: 'ambiguous', assignmentCount: 4, answers: [false, true],
  })
})

it('compares the expected answer with unique solver output independently', () => {
  for (const puzzle of [bells, lockers, lantern]) expect(runTest(puzzle).passed).toBe(true)
  expect(runTest(bells).assignments).toHaveLength(2)
  expect(runTest({ ...bells, test: { expected: 1 } }).passed).toBe(false)
  expect(runTest({ ...bells, constraints: [] }).passed).toBe(false)
  expect(() => runTest({ ...bells, test: { expected: '2' } })).toThrow(/domain/)
})
