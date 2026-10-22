import test from 'node:test'
import assert from 'node:assert/strict'
import { initialWelcome, decideWelcome, webDue, welcomeAvoid, welcomeNote, welcomeCard, WELCOME_KEY, WELCOME_DELAY } from '../src/welcome.js'
import { plan } from '../src/notify.js'
import fr from '../src/locales/fr.js'
import es from '../src/locales/es.js'
import fs from 'node:fs'
const mem = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m } }
test('fresh install is new; existing users updating are legacy and never congratulated', () => {
  assert.equal(initialWelcome(mem()).state, 'new')
  for (const o of [{ 'sf-onboarded': '1' }, { 'sf-cycle': JSON.stringify({ periods: [{ start: '2026-10-01' }] }) }, { 'sf-first-open': '2026-09-01' }, { 'sf-notify': '{}' }, { 'sf-profile': '{"name":"A"}' }]) {
    const s = mem(o), w = initialWelcome(s); assert.equal(w.state, 'legacy'); assert.equal(decideWelcome(w, { native: true, granted: true }).state, 'legacy') }
})
test('decided once and persisted: never fires twice (reopen, reinstall with restored data)', () => {
  const s = mem(); const w = initialWelcome(s); const next = decideWelcome(w, { native: true, granted: true, now: 1000 })
  assert.deepEqual(next, { state: 'scheduled', at: 1000 + WELCOME_DELAY }); s.setItem(WELCOME_KEY, JSON.stringify(next))
  assert.equal(decideWelcome(initialWelcome(s), { native: true, granted: true }).state, 'scheduled') // unchanged, no second schedule
  s.setItem('sf-onboarded', '1'); assert.equal(initialWelcome(s).state, 'scheduled')
  const done = mem({ [WELCOME_KEY]: '{"state":"done"}' }); assert.equal(initialWelcome(done).state, 'done')
})
test('denied → quiet Home card; granted web → system note a few seconds later, no card', () => {
  assert.deepEqual(decideWelcome({ state: 'new' }, { native: true, granted: false }), { state: 'card' })
  assert.deepEqual(decideWelcome({ state: 'new' }, { native: false, granted: false }), { state: 'card' })
  const w = decideWelcome({ state: 'new' }, { native: false, granted: true, now: 0 }); assert.equal(w.state, 'webnote'); assert.equal(w.webAt, 4e3)
  assert.ok(webDue(w, 4e3)); assert.ok(!webDue({ ...w, webShown: true }, 4e3)); assert.ok(!webDue(w, 2 * 864e5))
})
test('first-day check-in within 30 min of the welcome note is skipped', () => {
  const now = new Date(2026, 9, 22, 7, 45), w = decideWelcome({ state: 'new' }, { native: true, granted: true, now: +now })
  const l = plan({ cycle: null, prefs: { v: 2, on: true }, now, days: 2, avoid: welcomeAvoid(w) })
  assert.ok(!l.some(n => n.at.getDate() === 22 && n.slot === 'morning')); assert.equal(l.filter(n => n.at.getDate() === 22).length, 2); assert.equal(l.filter(n => n.at.getDate() === 23).length, 3)
  assert.ok(l.every(n => Math.abs(n.at - (w.at)) >= 30 * 6e4))
})
test('text: named, calm, no emoji, translated', () => {
  assert.equal(welcomeNote('').title, 'You did it, superstar!'); assert.equal(welcomeCard('Amara').cta, 'Come say hi')
  const n = welcomeNote('Amara'), c = welcomeCard('Amara'); assert.match(n.title, /Amara/); assert.match(c.title, /Amara/); assert.equal(n.route, '/?tab=relief&view=learn')
  for (const t of [n.title, n.body, c.title, c.body, c.cta]) assert.doesNotMatch(t, /\p{Extended_Pictographic}/u)
  const keys = [...fs.readFileSync(new URL('../src/welcome.js', import.meta.url), 'utf8').matchAll(/tx\("((?:[^"\\]|\\.)*)"/g)].map(m => m[1])
  for (const d of [fr, es]) for (const k of keys) { assert.ok(k in d, k); assert.notEqual(d[k], k) }
})
test('native welcome arrives within seconds; every native note uses the high-importance channel', async () => {
  assert.ok(WELCOME_DELAY <= 10e3); const { NATIVE_ICON, CHANNEL_ID } = await import('../src/notifyIcon.js'); assert.equal(NATIVE_ICON.channelId, CHANNEL_ID)
  const src = fs.readFileSync(new URL('../src/native.js', import.meta.url), 'utf8'); assert.match(src, /createChannel\(\{ id: CHANNEL_ID[^}]*importance: 4/)
  const { welcomeAsk } = await import('../src/welcome.js'); assert.match(welcomeAsk('Amara').title, /Amara/)
})
