import { test } from 'node:test'
import assert from 'node:assert/strict'
import { tick, startStep, startSession, ends } from '../src/reliefFlow.js'
const steps = [['a', 'Warmth on your belly', 'x', 3, 'heat'], ['b', 'Stretch', 'y', 2, 'st'], ['c', 'Breathe', 'z', 1, 'br']]
const run = (st, n) => { for (let k = 0; k < n; k++) st = tick(st, steps); return st }
test('step mode: timer ends, flips to next step and keeps running', () => {
  let st = startStep({ mode: null, i: 0, left: 0, run: false }, steps)
  assert.equal(st.left, 180); st = run(st, 179); assert.equal(st.i, 0); assert.equal(st.left, 1)
  st = tick(st, steps); assert.equal(st.i, 1); assert.equal(st.left, 120); assert.equal(st.run, true)
})
test('step mode runs through to the red-flag slide and stops', () => {
  let st = startStep({ mode: null, i: 0, left: 0, run: false }, steps); st = run(st, 180 + 120 + 60)
  assert.equal(st.i, steps.length); assert.equal(st.run, false)
})
test('pause freezes the timer and step', () => {
  let st = startStep({ mode: null, i: 1, left: 0, run: false }, steps); st = run(st, 10); st = { ...st, run: false }
  const fz = run(st, 500); assert.deepEqual(fz, st)
})
test('session mode visibly follows the elapsed time', () => {
  let st = startSession({ mode: null, i: 0, left: 0, run: false }, steps); assert.equal(st.left, ends(steps).at(-1))
  st = run(st, 180); assert.equal(st.i, 1); st = run(st, 120); assert.equal(st.i, 2); st = run(st, 60); assert.equal(st.i, steps.length); assert.equal(st.run, false)
})
