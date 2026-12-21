export default function Help() {
  return <article className="guide">
    <small>Field guide</small>
    <h1>How to solve a logic puzzle</h1>
    <p>Start with one possible answer. Work out which clues would be true and which
      would be false. Keep the answer only if it satisfies every rule. For example,
      if exactly one plaque tells the truth and your answer makes two plaques true,
      cross that answer off.</p>

    <h2>Reading a truth table</h2>
    <p>In formal logic, a statement is either true or false. Let <b>A</b> mean
      “the red lamp is on” and <b>B</b> mean “the blue lamp is on.”
      Find the row that matches the lamps, then read across to evaluate a clue.</p>
    <table>
      <caption>Two lamps, four possible states</caption>
      <thead><tr>
        {['A', 'B', 'NOT A', 'A AND B', 'A OR B', 'A XOR B', 'If A then B'].map(
          title => <th scope="col" key={title}>{title}</th>)}
      </tr></thead>
      <tbody>{[true, false].flatMap(a => [true, false].map(b =>
        <tr key={String(a) + String(b)}>
          {[a, b, !a, a && b, a || b, a !== b, !a || b].map((value, i) =>
            <td key={i}>{value ? 'T' : 'F'}</td>)}
        </tr>
      ))}</tbody>
    </table>
    <p>T means true and F means false. With both lamps on, OR is true and XOR is false.</p>
    <dl>
      <dt>NOT flips the truth value</dt>
      <dd>“The red lamp is off” is true whenever A is false.</dd>
      <dt>AND requires both</dt>
      <dd>“Red and blue are on” fails if either lamp is off.</dd>
      <dt>OR includes both</dt>
      <dd>“Red or blue is on” means at least one lamp is on. Both can be on.</dd>
      <dt>Exclusive OR (XOR) requires exactly one</dt>
      <dd>In conversation, “tea or coffee?” often implies you should pick just one.
        That’s XOR. “Either red or blue is on, but not both” rules out both lamps
        being on and both being off.</dd>
      <dt>IF A THEN B rules out one case</dt>
      <dd>“If red is on, then blue is on” fails only when red is on and blue is off.
        When red is off, the rule allows either state for blue. Seeing blue on
        alone does not prove that red is on.</dd>
    </dl>

    <h2>Checking your deduction</h2>
    <p>Tap a clue to cycle through True, False and ? (unknown). These marks are
      your notes and don’t affect the solver. Select an answer or use the arrows
      to arrange the steps, then choose <b>Check answer</b> or <b>Check order</b>.
      If your choice conflicts with the rules, revise it and check again.</p>
    <p>For a closer look, open <b>Engine diagnostics</b> and choose <b>Run test</b>.
      Each complete assignment gives every variable a value and satisfies all the rules.
      Several assignments can still give one <b>unique</b> answer. <b>Ambiguous</b> means
      multiple answers fit. <b>Inconsistent</b> means no assignment fits.</p>
    <p>A test passes when the unique answer matches the puzzle’s expected answer.
      <b> Show solutions</b> reveals the assignments and expected answer, so save it
      until you’re ready for spoilers.</p>
    <a href="#puzzle">Back to puzzle</a>
  </article>
}
