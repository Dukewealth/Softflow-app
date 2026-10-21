import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PRICES, priceFor, detectCountry, yearly, fmtPrice, fallback } from '../src/pricing.js'
import { initial, startSession, eligible, markShown, DAY } from '../src/softGate.js'
test('anchors', () => {
  assert.deepEqual(priceFor('US').plus, { month: 2.99, year: 29.99 }); assert.deepEqual(priceFor('US').pro, { month: 10, year: 100 })
  assert.deepEqual(priceFor('GH').plus, { month: 15, year: 150 }); assert.deepEqual(priceFor('GH').pro, { month: 50, year: 500 }); assert.equal(priceFor('GH').currency, 'GHS') })
test('Pro is about 3.3x Plus everywhere', () => { for (const [cc, [, plus, pro]] of Object.entries(PRICES)) { const r = pro / plus; assert.ok(r > 3.0 && r < 3.6, `${cc} ${r}`) } })
test('yearly is about 2 months free', () => { assert.equal(yearly(2.99), 29.99); assert.equal(yearly(4.49), 44.99); assert.equal(yearly(1500), 15000) })
test('fallback bands', () => { assert.equal(fallback('ZZ')[0], 'USD'); assert.ok(fallback('ET')[1] < fallback('TH')[1]) })
test('country detection', () => { assert.equal(detectCountry({ tz: 'Africa/Accra', langs: ['en-US'] }), 'GH'); assert.equal(detectCountry({ tz: 'UTC', langs: ['fr-SN'] }), 'SN'); assert.equal(detectCountry({ tz: 'UTC', langs: ['en'] }), 'US') })
test('formatting', () => { assert.match(fmtPrice(15, 'GHS', 'en', 'GH'), /15/); assert.equal(fmtPrice(2.99, 'USD', 'en', 'US'), '$2.99') })
test('soft gate: 7 days and 2 sessions', () => {
  const t0 = Date.parse('2026-01-01'); let s = startSession(initial(t0), t0)
  assert.equal(eligible(s, t0 + 8 * DAY), false, 'one session only')
  s = startSession(s, t0 + 2 * DAY); assert.equal(eligible(s, t0 + 6 * DAY), false, 'before 7 days'); assert.equal(eligible(s, t0 + 7 * DAY), true) })
test('soft gate: never on period days, in relief or when signed in', () => {
  const t0 = 0; let s = startSession(startSession(initial(t0), t0), t0 + DAY); const now = 10 * DAY
  for (const k of ['onPeriod', 'inRelief', 'signedIn', 'onboarding']) assert.equal(eligible(s, now, { [k]: true }), false, k) })
test('soft gate: 30-day snooze, max 3 times', () => {
  let s = startSession(startSession(initial(0), 0), DAY), now = 8 * DAY
  for (let i = 0; i < 3; i++) { assert.equal(eligible(s, now), true, 'show ' + i); s = markShown(s, now); assert.equal(eligible(s, now + 29 * DAY), false); now += 30 * DAY }
  assert.equal(eligible(s, now + 365 * DAY), false, 'never a 4th time') })
