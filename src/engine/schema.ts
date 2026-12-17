import { z } from 'zod'

const id = z.string().trim().min(1)
const value = z.union([z.string(), z.number(), z.boolean()])
export type Value = z.infer<typeof value>
const term = z.union([value, z.strictObject({ variable: id })])
type Term = z.infer<typeof term>

export type Expression =
  | { op: 'eq'; left: Term; right: Term }
  | { op: 'not'; arg: Expression }
  | { op: 'and' | 'or'; args: Expression[] }
  | { op: 'xor' | 'implies'; left: Expression; right: Expression }
  | { op: 'exactly'; count: number; args: Expression[] }
  | { op: 'ref'; statement: string }

export const expressionSchema: z.ZodType<Expression> = z.lazy(() =>
  z.discriminatedUnion('op', [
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
  }).optional(),
  test: z.strictObject({ expected: value }).optional(),
  variables: z.array(z.strictObject({ id, domain })).min(1),
  statements: z.array(z.strictObject({ id, expression: expressionSchema })),
  constraints: z.array(expressionSchema),
  objective: id,
}).superRefine((puzzle, ctx) => {
  function report(message: string) {
    ctx.addIssue({ code: 'custom', message })
  }
  const variables = new Set(puzzle.variables.map(v => v.id))
  const statements = new Map(puzzle.statements.map(s => [s.id, s.expression]))
  if (variables.size !== puzzle.variables.length) report('Duplicate variable ID')
  if (statements.size !== puzzle.statements.length) report('Duplicate statement ID')
  if (!variables.has(puzzle.objective)) report('Unknown objective ' + puzzle.objective)
  const objective = puzzle.variables.find(v => v.id === puzzle.objective)
  if (objective && puzzle.test && !objective.domain.includes(puzzle.test.expected)) {
    report('Expected answer outside objective domain')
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
