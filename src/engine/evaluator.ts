import type { Expression, Value } from './schema'

export type Assignment = ReadonlyMap<string, Value>

// One evaluator per complete assignment. Cache shared statement results only within it.
export function createEvaluator(
  assignment: Assignment,
  statements: ReadonlyMap<string, Expression>,
) {
  const cache = new Map<string, boolean>()
  function resolve(term: Value | { variable: string }): Value {
    if (typeof term !== 'object') return term
    const value = assignment.get(term.variable)
    if (value === undefined) throw new Error('Unassigned variable ' + term.variable)
    return value
  }
  function evaluate(expr: Expression): boolean {
    switch (expr.op) {
      case 'before': case 'immediatelyBefore': {
        const first = assignment.get(expr.first)
        const second = assignment.get(expr.second)
        if (typeof first !== 'number' || typeof second !== 'number') throw new Error('Missing position')
        return expr.op === 'before' ? first < second : first + 1 === second
      }
      case 'eq': return resolve(expr.left) === resolve(expr.right)
      case 'not': return !evaluate(expr.arg)
      case 'and': return expr.args.every(evaluate)
      case 'or': return expr.args.some(evaluate)
      case 'xor': return evaluate(expr.left) !== evaluate(expr.right)
      case 'implies': return !evaluate(expr.left) || evaluate(expr.right)
      case 'exactly': return expr.args.filter(evaluate).length === expr.count
      case 'ref': {
        const name = expr.statement
        const cached = cache.get(name)
        if (cached !== undefined) return cached
        const statement = statements.get(name)
        if (!statement) throw new Error('Unknown statement ' + name)
        const result = evaluate(statement)
        cache.set(name, result)
        return result
      }
      default: throw new Error('Unsupported expression')
    }
  }
  return evaluate
}
