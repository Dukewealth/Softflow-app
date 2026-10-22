// Pure timer logic for relief guides (unit-tested in tests/reliefFlow.test.mjs).
// state: { mode: null | 'session' | 'step', i, left, run }. steps: [[id, title, text, minutes, art], ...]; i === steps.length is the red-flag slide.
export const stepSecs = (steps, i) => (steps[i]?.[3] || 0) * 60
export const ends = steps => steps.reduce((a, s) => [...a, (a.at(-1) || 0) + s[3] * 60], [])
// one second passes. Step mode: when a step's timer ends, flip to the next step and start its timer; after the last step, show the red flags and stop.
// Session mode: one timer for the whole guide; the shown step follows the elapsed time, then the red flags.
export function tick(st, steps) {
  if (!st.run || !st.mode) return st
  const left = st.left - 1
  if (st.mode === 'step') {
    if (left > 0) return { ...st, left }
    const n = st.i + 1
    return n < steps.length ? { ...st, i: n, left: stepSecs(steps, n), run: true, advanced: true } : { ...st, i: steps.length, left: 0, run: false, advanced: true }
  }
  const E = ends(steps), total = E.at(-1), el = total - Math.max(left, 0)
  if (left <= 0) return { ...st, i: steps.length, left: 0, run: false }
  const i = E.findIndex(e => el < e)
  return { ...st, left, i: i < 0 ? steps.length : i }
}
export const startStep = (st, steps) => ({ ...st, mode: 'step', left: stepSecs(steps, st.i), run: true })
export const startSession = (st, steps) => { const E = ends(steps); return { ...st, mode: 'session', left: E.at(-1) - (st.i < steps.length && st.i ? E[st.i - 1] : 0), run: true } }
