import { moveStep } from './moveStep'
import Help from './Help'
import { useState, useEffect } from 'react'
import { runTest, sameAnswer, type Answer, type Puzzle, type Value } from './engine'
import signals from './engine/samples/signals.json'
import compass from './engine/samples/lockers.json'
import bells from './engine/samples/bells.json'
import lantern from './engine/samples/lantern.json'
import './App.css'

const samples = [compass, bells, lantern, signals]
type Sample = typeof samples[number]
const defaultMarks = ['?', 'True', 'False']
const label = (v: Answer) => Array.isArray(v) ? v.join(' → ')
  : typeof v === 'boolean' ? (v ? 'Yes' : 'No')
  : String(v).replace(/^./, c => c.toUpperCase())

export function Session({ puzzle, index }: { puzzle: Sample; index: number }) {
  const [annotations, setAnnotations] = useState<number[]>([])
  const initial = typeof puzzle.objective === 'string' ? undefined : puzzle.objective.order
  const [choice, setChoice] = useState<Answer | undefined>(initial)
  const [checked, setChecked] = useState(false)
  const [report, setReport] = useState<ReturnType<typeof runTest>>()
  const { rules, clues, question } = puzzle.problem
  const annotationsConfig = (puzzle.problem as NonNullable<Puzzle['problem']>).annotations
  const marks = ['?', ...(annotationsConfig?.tags ?? defaultMarks.slice(1))]
  const annotationInstruction = annotationsConfig?.instruction ??
    'Tap a clue to mark it true, false or unknown.'
  const options: Value[] = puzzle.variables.find(v => v.id === puzzle.objective)?.domain ?? []
  const correct = checked && report?.status === 'unique' && choice !== undefined &&
    sameAnswer(report.answers[0], choice)

  function move(from: number, to: number) {
    if (!Array.isArray(choice)) return
    setChoice(moveStep(choice, from, to))
    setChecked(false)
  }

  function reset() {
    setAnnotations([])
    setChoice(initial)
    setChecked(false)
    setReport(undefined)
  }

  return <>
    <section className="scene">
      <div><small>Field puzzle &nbsp; / &nbsp; 0{index + 1}</small>
        <h1>{puzzle.title}</h1><p>{rules}</p>
      </div>
      <img src="/landscape.svg" alt="" />
    </section>
    <div className="board">
      <section>
        <h2>Clues</h2>
        <p className="hint">{annotationInstruction}</p>
        {clues.map((clue, i) => {
          const mark = annotations[i] ?? 0
          return <button key={i} className={'clue mark' + mark} data-mark={mark ? 'tagged' : 'unmarked'}
            onClick={() => setAnnotations(clues.map((_, j) =>
              i === j ? (mark + 1) % marks.length : annotations[j] ?? 0))}>
            <b>{String.fromCharCode(65 + i)}</b>
            <span>{clue}</span><strong>{marks[mark]}</strong>
          </button>
        })}
      </section>
      <section className="answer">
        <small>Your deduction</small>
        <h2>{question}</h2>
        {Array.isArray(choice) ? <>
          <p className="hint">Use the arrows to move each task earlier or later.</p>
          <ol className="sequence" aria-label="Your order" aria-live="polite">
            {choice.map((step, i) => <li key={step}>
              <b>{i + 1}</b><span>{step}</span>
              <button aria-label={`Move ${step} up`} disabled={i === 0}
                onClick={() => move(i, i - 1)}>↑</button>
              <button aria-label={`Move ${step} down`} disabled={i === choice.length - 1}
                onClick={() => move(i, i + 1)}>↓</button>
            </li>)}
          </ol>
        </> : <div className="choices">{options.map(v =>
          <button key={JSON.stringify(v)} aria-pressed={choice === v}
            onClick={() => { setChoice(v); setChecked(false) }}>{label(v)}</button>
        )}</div>}
        <button className="primary" disabled={choice === undefined}
          onClick={() => { setReport(runTest(puzzle)); setChecked(true) }}>
          {initial ? 'Check order' : 'Check answer'}</button>
        <div role="status">{checked && (correct ? 'Correct! Your answer fits the rules.' : 'That answer conflicts with the rules. Try again.')}</div>
        <button className="reset" onClick={reset}>↺ Reset puzzle</button>
      </section>
    </div>
    <details className="tools">
      <summary>Engine diagnostics</summary>
      <button onClick={() => setReport(runTest(puzzle))}>Run test</button>
      {report && <div role="status">
        <p>Test {report.passed ? 'passed' : 'failed'} · {report.status} answer · {report.assignmentCount} complete assignment(s)</p>
        <details><summary>Show solutions</summary>
          <pre>{JSON.stringify(report.assignments.map(a => Object.fromEntries(a)), null, 2)}</pre>
          Expected answer — {label(puzzle.test.expected)}
        </details>
      </div>}
      <details><summary>View puzzle JSON</summary><pre>{JSON.stringify(puzzle, null, 2)}</pre></details>
    </details>
  </>
}

export default function App() {
  const [index, setIndex] = useState(0)
  const [help, setHelp] = useState(() => typeof window !== 'undefined' && window.location.hash === '#help')
  useEffect(() => {
    function navigate() {
      setHelp(window.location.hash === '#help')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  return <main>
    <header><div className="brand"><span>✦</span> Deduction Lab</div>
      <a href={help ? "#puzzle" : "#help"}>{help ? "Back to puzzle" : "Help"}</a>
      <select hidden={help} aria-label="Select puzzle" value={index} onChange={e => setIndex(Number(e.target.value))}>
        {samples.map((p, i) => <option key={i} value={i}>0{i+1} · {p.title}</option>)}
      </select>
    </header>
    {help && <Help />}
    <div hidden={help}><Session key={index} index={index} puzzle={samples[index]} /></div>
  </main>
}
