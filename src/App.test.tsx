import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import App from './App'

it('offers all three samples and starts with an unchecked puzzle', () => {
  const html = renderToStaticMarkup(<App />)
  for (const title of ['The missing compass', 'Bells at dusk', 'Harbor lights']) {
    expect(html).toContain(title)
  }
  expect(html).toContain('Which locker holds the compass?')
  expect(html).toContain('disabled="">Check answer')
  expect(html).not.toContain('Test passed')
})
