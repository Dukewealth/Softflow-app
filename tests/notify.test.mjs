import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { phaseOn, plan, compose, dayNum, migratePrefs, DAYS_AHEAD } from '../src/notify.js'
import { LINES, CHECKINS, INVITES, ROUTES, SLOTS, PHASES, GREET } from '../src/notifyMessages.js'
import fr from '../src/locales/fr.js'
import es from '../src/locales/es.js'
const start = new Date(2026, 9, 1), cycle = { start, len: 28, periodLen: 5, ov: 14 }
const at = d => new Date(2026, 9, d)
const ON = { v: 2, on: true }
test('phases across a 28-day cycle (src/predict.js boundaries)', () => {
  assert.equal(phaseOn(at(1), cycle), 'period'); assert.equal(phaseOn(at(5), cycle), 'period')
  assert.equal(phaseOn(at(6), cycle), 'follicular')
  assert.equal(phaseOn(at(14), cycle), 'ovulation'); assert.equal(phaseOn(at(26), cycle), 'luteal')
  assert.equal(phaseOn(at(27), cycle), 'pre'); assert.equal(phaseOn(at(29), cycle), 'period')
  assert.equal(phaseOn(new Date(2026, 8, 30), cycle), null)
})
test('3 check-ins every day for 14 days (every phase), all in the future, unique ids in 2000–2199', () => {
  for (const cy of [cycle, null]) {
    const now = new Date(2026, 9, 1, 0, 1), l = plan({ cycle: cy, prefs: ON, name: 'Amara', now, days: 14 })
    assert.equal(l.length, 42)
    for (let d = 1; d <= 14; d++) assert.deepEqual(l.filter(x => x.at.getDate() === d).map(x => x.slot), SLOTS)
    assert.ok(l.every(x => x.at > now && x.id >= 2000 && x.id < 2200)); assert.equal(new Set(l.map(x => x.id)).size, l.length)
    const t = l.filter(x => x.at.getDate() === 2).map(x => `${x.at.getHours()}:${x.at.getMinutes()}`); assert.deepEqual(t, ['8:0', '13:30', '19:30'])
  }
  const l = plan({ cycle, prefs: ON, now: new Date(2026, 9, 1, 12, 0), days: 2 })
  assert.deepEqual(l.filter(x => x.at.getDate() === 1).map(x => x.slot), ['afternoon', 'evening']) // 08:00 already passed
})
test('scheduling horizon respects pending limits (iOS 64, ids < 2200)', () => {
  const now = new Date(2026, 9, 1, 0, 1)
  assert.ok(plan({ cycle, prefs: ON, now, days: DAYS_AHEAD.ios }).length + 3 <= 64)
  assert.ok(plan({ cycle, prefs: ON, now, days: DAYS_AHEAD.android }).every(x => x.id < 2200))
})
test('each note matches her phase that day', () => {
  const l = plan({ cycle, prefs: ON, name: 'Amara', now: new Date(2026, 9, 1, 0, 1), days: 56 })
  for (const n of l) { const ph = phaseOn(n.at, cycle), pool = LINES[ph === 'pre' ? 'luteal' : ph][n.slot].map(x => x[0])
    assert.equal(n.phase, ph); assert.ok(pool.includes(n.line) || /breast check/.test(n.line), `${n.line} not in ${ph}/${n.slot}`)
    assert.ok(n.title.includes('Amara')); assert.ok(n.body.startsWith(n.line)); assert.ok(Object.values(ROUTES).includes(n.route)) }
  assert.equal(l.filter(n => /breast check/.test(n.line)).length, 2) // once a cycle
})
test('no repeated line within 14 days in any slot', () => {
  for (const cy of [cycle, { ...cycle, len: 35 }, { ...cycle, len: 24 }, null]) {
    const l = plan({ cycle: cy, prefs: ON, now: new Date(2026, 9, 1, 0, 1), days: 90 })
    for (const s of SLOTS) { const seq = l.filter(x => x.slot === s)
      seq.forEach((n, i) => { for (let j = Math.max(0, i - 13); j < i; j++) assert.notEqual(seq[j].line, n.line, `${s} repeat at ${n.at.toDateString()}`) })
      seq.forEach((n, i) => { if (i) assert.notEqual(seq[i - 1].body, n.body) }) }
  }
})
test('pool is large, calm and emoji-free', () => {
  let total = 0
  for (const s of SLOTS) { const n = PHASES.reduce((a, p) => a + LINES[p][s].length, 0); total += n; assert.ok(n >= 40, `${s}: ${n}`) }
  assert.ok(total >= 160)
  const all = [...PHASES.flatMap(p => SLOTS.flatMap(s => LINES[p][s].map(x => x[0]))), ...SLOTS.flatMap(s => CHECKINS[s]), ...Object.values(INVITES).flat(), ...SLOTS.flatMap(s => GREET[s].map(g => g('X')))]
  for (const t of all) { assert.doesNotMatch(t, /\p{Extended_Pictographic}/u, t); assert.doesNotMatch(t, /\b(should have|failed|forgot|warning|danger|urgent|must)\b/i, t) }
  const l = plan({ cycle, prefs: ON, name: 'Amara', now: new Date(2026, 9, 1, 0, 1), days: 28 }); assert.ok(l.every(n => n.body.length <= 240 && n.title.length <= 40))
})
test('per-slot switches, quiet mode and off', () => {
  const l = plan({ cycle, prefs: { ...ON, slots: { morning: true, afternoon: false, evening: true }, evening: '21:15' }, now: new Date(2026, 9, 1, 0, 1), days: 7 })
  assert.equal(l.length, 14); assert.ok(l.every(x => x.slot !== 'afternoon')); assert.ok(l.filter(x => x.slot === 'evening').every(x => x.at.getHours() === 21 && x.at.getMinutes() === 15))
  const q = plan({ cycle, prefs: { ...ON, quiet: true }, now: new Date(2026, 9, 1, 0, 1), days: 28 }); assert.ok(q.every(x => x.phase === 'period')); assert.equal(q.length, 15)
  assert.equal(plan({ cycle, prefs: { v: 2, on: false }, now: new Date(2026, 9, 1) }).length, 0)
})
test('migration: on by default, explicit off respected, old 13:00 default → 13:30', () => {
  assert.equal(migratePrefs(null).on, true)
  assert.equal(migratePrefs({ on: false, asked: false, morning: '08:00', afternoon: '13:00' }).on, true) // never chose: on
  assert.equal(migratePrefs({ on: false, asked: false }).afternoon, '13:30')
  assert.equal(migratePrefs({ on: false, asked: true }).on, false) // said "Not now" or turned off
  assert.equal(migratePrefs({ on: false, asked: true }).off, true)
  const m = migratePrefs({ on: true, asked: true, morning: '07:15', afternoon: '12:45', quiet: true }); assert.deepEqual([m.on, m.morning, m.afternoon, m.quiet, m.v], [true, '07:15', '12:45', true, 2])
  assert.equal(migratePrefs({ v: 2, on: false, off: true }).on, false)
})
test('every message string is translated in FR and ES with matching placeholders', () => {
  const src = fs.readFileSync(new URL('../src/notifyMessages.js', import.meta.url), 'utf8')
  const keys = [...src.matchAll(/tx\("((?:[^"\\]|\\.)*)"/g)].map(m => JSON.parse(`"${m[1]}"`)); assert.ok(keys.length > 200)
  const ph = s => (s.match(/\{\d+\}/g) || []).sort().join()
  for (const d of [fr, es]) for (const k of keys) { assert.ok(k in d, `missing: ${k}`); assert.equal(ph(d[k]), ph(k), k); assert.notEqual(d[k], k, `untranslated: ${k}`) }
})
test('compose without a cycle still checks in and invites her to log', () => {
  const days = Array.from({ length: 14 }, (_, i) => compose({ phase: null, slot: 'morning', name: '', day: 20000 + i }))
  assert.ok(days.some(n => n.route === ROUTES.log)); assert.ok(days.every(n => n.title.length > 0 && n.body.length > 0))
})
