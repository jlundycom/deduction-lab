import { expect, it } from 'vitest'
import { puzzleSchema } from './index'
import puzzle from './samples/lockers.json'

it('accepts version 1 and rejects malformed data', () => {
  expect(puzzleSchema.parse(puzzle)).toEqual(puzzle)
  for (const patch of [
    { version: 2 }, { notes: 'guess' }, { constraints: [{ op: 'eval' }] },
    { constraints: [{ op: 'exactly', count: -1, args: [] }] },
    { variables: [...puzzle.variables, ...puzzle.variables] },
    { statements: [...puzzle.statements, ...puzzle.statements] },
    ...[[], [1, 1], [null], [Infinity]].map(domain => ({ variables: [{ id: 'locker', domain }] })),
  ]) expect(puzzleSchema.safeParse({ ...puzzle, ...patch }).success).toBe(false)
})

const ref = (statement: string) => ({ op: 'ref', statement })
it('checks objectives, unused definitions and short-circuited branches', () => {
  expect(() => puzzleSchema.parse({ ...puzzle, objective: 'other' })).toThrow(/Unknown objective/)
  for (const expression of [
    ref('missing'),
    { op: 'or', args: [{ op: 'eq', left: 1, right: 1 }, { op: 'eq', left: 1, right: { variable: 'y' } }] },
  ]) {
    const statements = [...puzzle.statements, { id: 'unused', expression }]
    expect(() => puzzleSchema.parse({ ...puzzle, statements })).toThrow(/Unknown/)
  }
})

it('rejects direct and indirect cycles even in unused definitions', () => {
  for (const target of ['a', 'b']) {
    const statements = [
      { id: 'a', expression: ref(target) },
      { id: 'b', expression: { op: 'not', arg: ref('a') } },
    ]
    expect(() => puzzleSchema.parse({ ...puzzle, statements, constraints: [] })).toThrow(/Cyclic/)
  }
})
