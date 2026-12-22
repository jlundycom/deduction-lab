import Help from './Help'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { moveStep } from './moveStep'
import App, { Session } from './App'
import signals from './engine/samples/signals.json'
import { runTest, sameAnswer } from './engine'

it('offers all four samples and starts with an unchecked puzzle', () => {
  const html = renderToStaticMarkup(<App />)
  for (const title of ['The missing compass', 'Bells at dusk', 'Harbor lights', signals.title]) {
    expect(html).toContain(title)
  }
  expect(html).toContain('Which locker holds the compass?')
  expect(html).toContain('disabled="">Check answer')
  expect(html).not.toContain('Test passed')
})

it('renders ordering controls and reaches the solution without changing the reset order', () => {
  const html = renderToStaticMarkup(<Session puzzle={signals} index={3} />)
  expect(html).toContain('Check order')
  expect(html).toContain('First, Early, Late and Last')
  expect(html).toContain('<strong>?</strong>')
  expect(html).toContain('Move Raise the flag up" disabled')
  expect(html).toContain('Move Send the radio call down" disabled')
  const start = signals.objective.order
  const solution = runTest(signals).answers[0]
  const result = moveStep(moveStep(moveStep(start, 0, 1), 3, 2), 2, 1)
  expect(sameAnswer(result, solution)).toBe(true)
  expect(sameAnswer(start, solution)).toBe(false)
  expect(moveStep(start, 0, -1)).toEqual(start)
})

it('links puzzles to a guide distinguishing inclusive and exclusive OR', () => {
  expect(renderToStaticMarkup(<App />)).toContain('href="#help"')
  const guide = renderToStaticMarkup(<Help />)
  expect(guide).toContain('href="#puzzle"')
  expect(guide).toContain('Engine diagnostics')
  const rows = [...guide.matchAll(/<tr>(<td>.*?)<\/tr>/g)]
  expect(rows.map(row => row[1].replace(/<[^>]+>/g, ''))).toEqual([
    'TTFTTFT', 'TFFFTTF', 'FTTFTTT', 'FFTFFFT',
  ])
})
