import { expect, it } from 'vitest'
import { createEvaluator } from './evaluator'
import type { Expression, Value } from './schema'

const truth = (right: Value): Expression => ({ op: 'eq', left: true, right })
const evaluate = createEvaluator(new Map([['x', true]]), new Map([['a', truth(false)]]))

it('resolves variables and statements with strict equality', () => {
  expect(evaluate({ op: 'eq', left: { variable: 'x' }, right: true })).toBe(true)
  expect(evaluate(truth(1))).toBe(false)
  expect(evaluate({ op: 'ref', statement: 'a' })).toBe(false)
})

for (const a of [false, true]) for (const b of [false, true]) {
  it(`evaluates operators for ${a}, ${b}`, () => {
    const left = truth(a)
    const right = truth(b)
    const args = [left, right]
    expect(evaluate({ op: 'not', arg: left })).toBe(!a)
    expect(evaluate({ op: 'and', args })).toBe(a && b)
    expect(evaluate({ op: 'or', args })).toBe(a || b)
    expect(evaluate({ op: 'xor', left, right })).toBe(a !== b)
    expect(evaluate({ op: 'implies', left, right })).toBe(!a || b)
    for (const count of [0, 1, 2]) {
      expect(evaluate({ op: 'exactly', count, args })).toBe(Number(a) + Number(b) === count)
    }
  })
}
