import { useState } from 'react'
import { runTest, type Value } from './engine'
import compass from './engine/samples/lockers.json'
import bells from './engine/samples/bells.json'
import lantern from './engine/samples/lantern.json'
import './App.css'

const samples = [compass, bells, lantern]
type Sample = typeof samples[number]
const marks = ['?', 'True', 'False']
const label = (v: Value) => typeof v === 'boolean' ? (v ? 'Yes' : 'No')
  : String(v).replace(/^./, c => c.toUpperCase())

function Session({ puzzle, index }: { puzzle: Sample; index: number }) {
  const [annotations, setAnnotations] = useState<number[]>([])
  const [choice, setChoice] = useState<Value>()
  const [checked, setChecked] = useState(false)
  const [report, setReport] = useState<ReturnType<typeof runTest>>()
  const { rules, clues, question } = puzzle.problem
  const options: Value[] = puzzle.variables.find(v => v.id === puzzle.objective)!.domain
  const correct = checked && report?.status === 'unique' && report.answers[0] === choice

  function reset() {
    setAnnotations([])
    setChoice(undefined)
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
        <p className="hint">Tap a clue to mark it true, false or unknown.</p>
        {clues.map((clue, i) => {
          const mark = annotations[i] ?? 0
          return <button key={i} className={'clue mark' + mark}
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
        <div className="choices">{options.map(v =>
          <button key={JSON.stringify(v)} aria-pressed={choice === v}
            onClick={() => { setChoice(v); setChecked(false) }}>{label(v)}</button>
        )}</div>
        <button className="primary" disabled={choice === undefined}
          onClick={() => { setReport(runTest(puzzle)); setChecked(true) }}>Check answer</button>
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
  return <main>
    <header><div className="brand"><span>✦</span> Deduction Lab</div>
      <select aria-label="Select puzzle" value={index} onChange={e => setIndex(Number(e.target.value))}>
        {samples.map((p, i) => <option key={i} value={i}>0{i+1} · {p.title}</option>)}
      </select>
    </header>
    <Session key={index} index={index} puzzle={samples[index]} />
  </main>
}
