import test from 'node:test'
import assert from 'node:assert/strict'
import { phaseOn, plan, compose, dayNum } from '../src/notify.js'
import { LINES, CHECKINS } from '../src/notifyMessages.js'
const start = new Date(2026, 9, 1), cycle = { start, len: 28, periodLen: 5, ov: 14 }
const at = d => new Date(2026, 9, d)
test('phases across a 28-day cycle', () => {
  assert.equal(phaseOn(at(1), cycle), 'period'); assert.equal(phaseOn(at(5), cycle), 'period')
  assert.equal(phaseOn(at(6), cycle), 'follicular'); assert.equal(phaseOn(at(12), cycle), 'follicular')
  assert.equal(phaseOn(at(13), cycle), 'ovulation'); assert.equal(phaseOn(at(16), cycle), 'ovulation')
  assert.equal(phaseOn(at(17), cycle), 'luteal'); assert.equal(phaseOn(at(26), cycle), 'luteal')
  assert.equal(phaseOn(at(27), cycle), 'pre'); assert.equal(phaseOn(at(28), cycle), 'pre')
  assert.equal(phaseOn(at(29), cycle), 'period') // next cycle
  assert.equal(phaseOn(new Date(2026, 8, 30), cycle), null)
})
test('3 notes on period days, 1 otherwise, all in the future', () => {
  const now = new Date(2026, 9, 1, 12, 0)
  const l = plan({ cycle, prefs: { on: true }, name: 'Amara', now, days: 7 })
  const day1 = l.filter(x => x.at.getDate() === 1).map(x => x.slot)
  assert.deepEqual(day1, ['afternoon', 'evening']) // 08:00 already passed
  assert.equal(l.filter(x => x.at.getDate() === 2).length, 3)
  assert.equal(l.filter(x => x.at.getDate() === 6).length, 1)
  assert.ok(l.every(x => x.at > now))
  assert.equal(new Set(l.map(x => x.id)).size, l.length)
})
test('quiet mode = period days only; off = nothing', () => {
  const l = plan({ cycle, prefs: { on: true, quiet: true }, now: new Date(2026, 9, 1, 0, 0), days: 28 })
  assert.ok(l.every(x => x.phase === 'period')); assert.equal(l.length, 15)
  assert.equal(plan({ cycle, prefs: { on: false }, now: new Date(2026, 9, 1) }).length, 0)
})
test('custom times are used, bad times fall back', () => {
  const l = plan({ cycle, prefs: { on: true, morning: '07:15', evening: '25:99' }, now: new Date(2026, 9, 1, 0, 0), days: 1 })
  assert.equal(l[0].at.getHours(), 7); assert.equal(l[0].at.getMinutes(), 15); assert.equal(l[2].at.getHours(), 19)
})
test('name, check-in, invite and deep link', () => {
  const m = compose('period', 'morning', 'Amara', 100)
  assert.match(m.title, /Good morning, Amara/); assert.equal(m.route, '/?tab=relief')
  assert.ok(CHECKINS.some(c => m.body.includes(c))); assert.match(m.body, /Tap/)
  assert.match(compose('luteal', 'morning', '', 5).title, /Good morning, love/)
  assert.equal(compose('ovulation', 'morning', 'A', 5).route, '/?tab=rhythm')
})
test('no repeats on consecutive days', () => {
  for (const ph of ['follicular', 'ovulation', 'luteal', 'pre']) for (let d = 20000; d < 20060; d++) assert.notEqual(compose(ph, 'morning', 'A', d).body, compose(ph, 'morning', 'A', d + 1).body)
  for (const s of ['morning', 'afternoon', 'evening']) for (let d = 20000; d < 20060; d++) {
    const a = compose('period', s, 'A', d).body.split('?')[0], b = compose('period', s, 'A', d + 1).body.split('?')[0]; assert.notEqual(a, b) }
})
test('pools are large and brief', () => {
  for (const [k, v] of Object.entries(LINES)) { assert.ok(v.length >= 7, k); v.forEach(x => assert.ok(x.length <= 70, x)) }
  for (let d = 0; d < 50; d++) for (const ph of ['period', 'luteal']) assert.ok(compose(ph, 'morning', 'Amara', d).body.length <= 160)
})
