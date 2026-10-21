import test from 'node:test'
import assert from 'node:assert/strict'
import { predict, cleanPeriods, cycleLengths, ovulationSignal, keyOf, parseKey, addDays, diffDays, phaseIndex } from '../src/predict.js'
const K = (y, m, d) => keyOf(new Date(y, m - 1, d))
const hist = (first, lens, end = 4) => { let d = parseKey(first); const out = [{ start: keyOf(d), end: keyOf(addDays(d, end)) }]
  for (const l of lens) { d = addDays(d, l); out.push({ start: keyOf(d), end: keyOf(addDays(d, end)) }) } return out }

test('regular 28: next start, ovulation 13 days before it, 6-day fertile window', () => {
  const periods = hist('2026-01-05', Array(8).fill(28)), last = parseKey(periods.at(-1).start)
  const p = predict({ periods }, addDays(last, 3))
  assert.equal(p.len, 28); assert.equal(keyOf(p.nextPeriod), keyOf(addDays(last, 28)))
  assert.equal(diffDays(p.nextPeriod, p.ovDate), 13)
  assert.equal(diffDays(p.ovDate, p.start) + 1, 16) // counted back from the next period, not "day 14" by rule
  assert.equal(diffDays(p.ovEarliest, p.fertileStart), 5); assert.equal(keyOf(p.fertileEnd), keyOf(p.ovLatest))
  assert.equal(p.confidence, 'high'); assert.equal(p.irregular, false); assert.equal(p.periodLen, 5)
})
test('regular 32', () => {
  const periods = hist('2026-01-01', Array(6).fill(32)), last = parseKey(periods.at(-1).start), p = predict({ periods }, last)
  assert.equal(p.len, 32); assert.equal(diffDays(p.ovDate, last) + 1, 20); assert.equal(p.toPeriod, 32)
})
test('no history uses her onboarding answer, then 28', () => {
  assert.equal(predict({ periods: [] }, new Date(2026, 9, 21), { cycleLen: 31 }).len, 31)
  const p = predict({ periods: [] }, new Date(2026, 9, 21)); assert.equal(p.len, 28); assert.equal(p.sample, true); assert.equal(p.confidence, 'low')
})
test('one period: answer-based, low confidence, wide window', () => {
  const p = predict({ periods: [{ start: '2026-10-01', end: null }] }, new Date(2026, 9, 5), { cycleLen: 30 })
  assert.equal(p.len, 30); assert.equal(keyOf(p.nextPeriod), '2026-10-31'); assert.equal(p.confidence, 'low'); assert.ok(p.spread >= 3)
})
test('recency weighting moves toward recent cycles; shrinkage keeps 2 cycles near the prior', () => {
  const p = predict({ periods: hist('2026-01-01', [26, 26, 26, 26, 33, 33, 33]) }, new Date(2026, 6, 1)); assert.equal(p.len, 30)
  const q = predict({ periods: hist('2026-01-01', [34]) }, new Date(2026, 1, 10), { cycleLen: 28 }); assert.equal(q.len, 31)
})
test('outliers: a missed log (56) and a 12-day bleed gap are ignored', () => {
  const periods = hist('2026-01-01', [29, 28, 56, 29, 28, 30]); const c = cycleLengths(cleanPeriods(periods))
  assert.deepEqual(c.filter(x => !x.used).map(x => x.len), [56]); assert.equal(predict({ periods }, new Date(2026, 7, 1)).len, 29)
  const ps = cleanPeriods([{ start: '2026-03-01', end: '2026-03-05' }, { start: '2026-03-08' }, { start: '2026-03-29' }]); assert.equal(ps.length, 2)
})
test('overlapping and duplicate logs merge', () => {
  const ps = cleanPeriods([{ start: '2026-05-01', end: '2026-05-06' }, { start: '2026-05-03', end: '2026-05-07' }, { start: '2026-05-01' }])
  assert.equal(ps.length, 1); assert.equal(ps[0].end, '2026-05-07')
  assert.equal(cleanPeriods([{ start: '2026-05-04', end: '2026-05-01' }])[0].end, null) // end before start is dropped
})
test('period logged without an end date uses her usual length, never breaks', () => {
  const periods = [{ start: '2026-08-01', end: '2026-08-06' }, { start: '2026-08-29', end: '2026-09-03' }, { start: '2026-09-26' }]
  const p = predict({ periods }, new Date(2026, 8, 27)); assert.equal(p.periodLen, 6); assert.equal(p.rawDay, 2); assert.ok(p.nextPeriod > new Date(2026, 9, 20))
})
test('irregular cycles are flagged gently, with a reason', () => {
  const p = predict({ periods: hist('2026-01-01', [24, 38, 27, 41, 30]) }, new Date(2026, 6, 1))
  assert.equal(p.irregular, true); assert.equal(p.irregularWhy, 'variable'); assert.notEqual(p.confidence, 'high'); assert.ok(p.spread >= 5)
  const s = predict({ periods: hist('2026-01-01', [19, 19, 20, 19]) }, new Date(2026, 3, 1)); assert.equal(s.irregular, true); assert.equal(s.irregularWhy, 'short')
  assert.equal(predict({ periods: hist('2026-01-01', [27, 29, 28, 30]) }, new Date(2026, 4, 1)).irregular, false)
})
test('DST crossings never shift a day (US Mar 8 and Nov 1 2026, EU Mar 29 / Oct 25)', () => {
  for (const [a, b, n] of [['2026-02-20', '2026-03-20', 28], ['2026-10-15', '2026-11-12', 28], ['2026-03-15', '2026-04-12', 28], ['2026-10-10', '2026-11-07', 28]]) {
    assert.equal(diffDays(parseKey(b), parseKey(a)), n); assert.equal(keyOf(addDays(parseKey(a), n)), b) }
  const p = predict({ periods: hist('2026-01-10', [28, 28, 28]) }, new Date(2026, 3, 5, 23, 30)); assert.equal(keyOf(p.nextPeriod), '2026-05-02')
})
test('leap years: Feb 29 counts', () => {
  assert.equal(keyOf(addDays(parseKey('2028-02-15'), 28)), '2028-03-14'); assert.equal(keyOf(addDays(parseKey('2027-02-15'), 28)), '2027-03-15')
  assert.equal(diffDays(parseKey('2028-03-01'), parseKey('2028-02-28')), 2)
})
test('late period: days late counted, not clamped', () => {
  const p = predict({ periods: hist('2026-01-01', [28, 28, 28]) }, new Date(2026, 4, 3)) // last start 2026-03-26, due 2026-04-23
  assert.equal(keyOf(p.nextPeriod), '2026-04-23'); assert.equal(p.late, 10); assert.equal(p.toPeriod, 0); assert.equal(p.rawDay, 39)
})
test('LH test confirms ovulation and re-times the next period from the luteal phase', () => {
  const periods = hist('2026-01-01', [28, 28, 28]), start = parseKey(periods.at(-1).start)
  const signs = { [keyOf(addDays(start, 18))]: ['lh'] }
  const p = predict({ periods, signs }, addDays(start, 21))
  assert.equal(p.ovSource, 'lh'); assert.equal(keyOf(p.ovDate), keyOf(addDays(start, 19))); assert.equal(keyOf(p.nextPeriod), keyOf(addDays(start, 32)))
})
test('BBT 3-over-6 rule', () => {
  const s = parseKey('2026-06-01'), t = [36.4, 36.5, 36.4, 36.45, 36.5, 36.4, 36.45, 36.55, 36.7, 36.75], ovulations = t.map((x, i) => ({ date: keyOf(addDays(s, 8 + i)), temp: String(x), signs: ['bbt'] }))
  // cover = 36.5 (highest of the six before); 36.55, 36.7, 36.75 are above it and the third is ≥ cover + 0.2 → ovulation the day before 36.55
  const r = ovulationSignal({ ovulations, signs: {} }, s, addDays(s, 30)); assert.equal(r.source, 'bbt'); assert.equal(keyOf(r.date), keyOf(addDays(s, 8 + 7 - 1)))
  const flat = t.map((x, i) => ({ date: keyOf(addDays(s, 8 + i)), temp: '36.5' })); assert.equal(ovulationSignal({ ovulations: flat }, s, addDays(s, 30)).source, 'logged')
})
test('mucus peak day and personal luteal length are learned from past cycles', () => {
  const periods = hist('2026-01-01', [30, 30, 30, 30]), signs = {}
  for (let i = 0; i < 4; i++) signs[keyOf(addDays(parseKey(periods[i].start), 18 - 1))] = ['lh'] // LH day 18 → ov day 19 → luteal 12
  const p = predict({ periods, signs }, parseKey(periods.at(-1).start)); assert.equal(p.lutealLearned, 4); assert.equal(p.luteal, 12); assert.equal(p.lutealRange, 1) // 12 measured, gently shrunk toward 13
  assert.equal(diffDays(p.nextPeriod, p.ovDate), 12)
  const m = ovulationSignal({ signs: { '2026-06-12': ['mucus'], '2026-06-14': ['mucus'] } }, parseKey('2026-06-01'), parseKey('2026-06-30')); assert.equal(m.source, 'mucus'); assert.equal(keyOf(m.date), '2026-06-14')
})
test('signals too early in the cycle are ignored', () => {
  assert.equal(ovulationSignal({ signs: { '2026-06-03': ['lh'] } }, parseKey('2026-06-01'), parseKey('2026-06-30')), null)
})
test('phase boundaries are shared and consistent', () => {
  assert.deepEqual([1, 5, 6, 13, 14, 17, 18, 28].map(d => phaseIndex(d, 15, 5)), [0, 0, 1, 1, 2, 2, 3, 3])
})
test('confidence grows with steady history', () => {
  assert.equal(predict({ periods: hist('2026-01-01', [28, 29, 28]) }, new Date(2026, 3, 1)).confidence, 'medium')
  assert.equal(predict({ periods: hist('2026-01-01', [28, 29, 28, 28, 27, 28]) }, new Date(2026, 6, 1)).confidence, 'high')
})
