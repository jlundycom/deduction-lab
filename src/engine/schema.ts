import { z } from 'zod'

const id = z.string().trim().min(1)
const value = z.union([z.string(), z.number(), z.boolean()])
export type Value = z.infer<typeof value>
const term = z.union([value, z.strictObject({ variable: id })])
type Term = z.infer<typeof term>

export type Expression =
  | { op: 'before' | 'immediatelyBefore'; first: string; second: string }
  | { op: 'eq'; left: Term; right: Term }
  | { op: 'not'; arg: Expression }
  | { op: 'and' | 'or'; args: Expression[] }
  | { op: 'xor' | 'implies'; left: Expression; right: Expression }
  | { op: 'exactly'; count: number; args: Expression[] }
  | { op: 'ref'; statement: string }

export const expressionSchema: z.ZodType<Expression> = z.lazy(() =>
  z.discriminatedUnion('op', [
    z.strictObject({ op: z.enum(['before', 'immediatelyBefore']), first: id, second: id }),
    z.strictObject({ op: z.literal('eq'), left: term, right: term }),
    z.strictObject({ op: z.literal('not'), arg: expressionSchema }),
    z.strictObject({ op: z.enum(['and', 'or']), args: z.array(expressionSchema).min(1) }),
    z.strictObject({
      op: z.enum(['xor', 'implies']), left: expressionSchema, right: expressionSchema,
    }),
    z.strictObject({
      op: z.literal('exactly'), count: z.int().nonnegative(), args: z.array(expressionSchema),
    }),
    z.strictObject({ op: z.literal('ref'), statement: id }),
  ]),
)

const domain = z.array(value).min(1).refine(
  values => new Set(values).size === values.length, 'Duplicate domain value',
)

export const puzzleSchema = z.strictObject({
  version: z.literal(1),
  title: z.string().min(1),
  problem: z.strictObject({
    rules: z.string().trim().min(1),
    clues: z.array(z.string().trim().min(1)).min(1),
    question: z.string().trim().min(1),
    annotations: z.strictObject({
      instruction: z.string().trim().min(1),
      tags: z.array(z.string().trim().min(1)).min(1).refine(
        tags => new Set(tags).size === tags.length, 'Duplicate annotation tag',
      ),
    }).optional(),
  }).optional(),
  test: z.strictObject({ expected: z.union([value, z.array(id)]) }).optional(),
  variables: z.array(z.strictObject({ id, domain })).min(1),
  statements: z.array(z.strictObject({ id, expression: expressionSchema })),
  constraints: z.array(expressionSchema),
  objective: z.union([id, z.strictObject({ order: z.array(id).min(2) })]),
}).superRefine((puzzle, ctx) => {
  function report(message: string) {
    ctx.addIssue({ code: 'custom', message })
  }
  const variables = new Set(puzzle.variables.map(v => v.id))
  const statements = new Map(puzzle.statements.map(s => [s.id, s.expression]))
  if (variables.size !== puzzle.variables.length) report('Duplicate variable ID')
  if (statements.size !== puzzle.statements.length) report('Duplicate statement ID')
  const { objective, test } = puzzle
  const expected = test?.expected
  const steps = new Set(typeof objective === 'string' ? [] : objective.order)
  if (typeof objective === 'string') {
    const target = puzzle.variables.find(v => v.id === objective)
    if (!target) report('Unknown objective ' + objective)
    else if (expected !== undefined && (Array.isArray(expected) || !target.domain.includes(expected))) {
      report('Expected answer outside objective domain')
    }
  } else {
    if (steps.size !== objective.order.length) report('Duplicate order step')
    for (const step of steps) {
      const positions = puzzle.variables.find(v => v.id === step)?.domain
      if (!positions) report('Unknown order step ' + step)
      else if (positions.some(n => typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > steps.size)) {
        report('Invalid position domain for ' + step)
      }
    }
    if (expected !== undefined && (!Array.isArray(expected) || expected.length !== steps.size ||
      new Set(expected).size !== steps.size || expected.some(step => !steps.has(step)))) {
      report('Expected order must contain each step once')
    }
  }

  const active = new Set<string>()
  const visited = new Set<string>()
  function visit(name: string) {
    if (active.has(name)) return report('Cyclic statement reference at ' + name)
    if (visited.has(name)) return
    const expression = statements.get(name)
    if (!expression) return report('Unknown statement ' + name)
    active.add(name)
    check(expression)
    active.delete(name)
    visited.add(name)
  }
  function check(expr: Expression): void {
    switch (expr.op) {
      case 'before': case 'immediatelyBefore':
        for (const step of [expr.first, expr.second]) {
          if (!steps.has(step)) report('Unknown order step ' + step)
        }
        return
      case 'ref': return visit(expr.statement)
      case 'eq':
        for (const operand of [expr.left, expr.right]) {
          if (typeof operand === 'object' && !variables.has(operand.variable)) {
            report('Unknown variable ' + operand.variable)
          }
        }
        return
      case 'not': return check(expr.arg)
      case 'and': case 'or': case 'exactly': return expr.args.forEach(check)
      case 'xor': case 'implies':
        check(expr.left)
        check(expr.right)
    }
  }
  statements.forEach((_, name) => visit(name))
  puzzle.constraints.forEach(check)
})

export type Puzzle = z.infer<typeof puzzleSchema>
