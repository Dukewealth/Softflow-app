import test from 'node:test'; import assert from 'node:assert/strict'
import { parseSub, pathOf, parsePath, dueSlot, message, idOf, okTz } from '../api/_lib/push.js'
const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc123', keys: { p256dh: 'B'.repeat(87), auth: 'a'.repeat(22) } }
test('valid subscription → record without personal data', () => {
  const r = parseSub({ subscription: sub, tz: 'Africa/Accra', lang: 'fr', hours: { morning: 8, afternoon: 13, evening: false }, name: 'Ama', cycle: { start: 1 } })
  assert.deepEqual(Object.keys(r).sort(), ['hours', 'id', 'lang', 'sub', 'tz']); assert.deepEqual(r.hours, { morning: 8, afternoon: 13 }); assert.equal(r.id, idOf(sub.endpoint))
  assert.ok(!JSON.stringify(r).includes('Ama'))
})
test('rejects non-push hosts, bad keys, bad tz', () => {
  assert.equal(parseSub({ subscription: { ...sub, endpoint: 'https://evil.example/x' }, tz: 'UTC' }), null)
  assert.equal(parseSub({ subscription: { ...sub, endpoint: 'http://fcm.googleapis.com/x' }, tz: 'UTC' }), null)
  assert.equal(parseSub({ subscription: { ...sub, keys: { p256dh: '<script>', auth: 'x' } }, tz: 'UTC' }), null)
  assert.equal(parseSub({ subscription: sub, tz: 'Mars/Base' }), null); assert.equal(okTz('../etc'), false)
  assert.ok(parseSub({ subscription: { ...sub, endpoint: 'https://web.push.apple.com/QW' }, tz: 'America/Los_Angeles' }))
})
test('path round-trip', () => { const r = parseSub({ subscription: sub, tz: 'America/Argentina/Buenos_Aires', lang: 'es', hours: { morning: 7, evening: 20, afternoon: false } })
  const p = parsePath(pathOf(r)); assert.deepEqual(p, { id: r.id, lang: 'es', tz: r.tz, hours: { morning: 7, evening: 20 } }) })
test('due by LOCAL hour', () => { const r = parseSub({ subscription: sub, tz: 'Africa/Accra', lang: 'en' }) // UTC+0
  assert.equal(dueSlot(r, new Date('2026-10-23T08:10:00Z')), 'morning'); assert.equal(dueSlot(r, new Date('2026-10-23T13:00:00Z')), 'afternoon')
  assert.equal(dueSlot(r, new Date('2026-10-23T19:59:00Z')), 'evening'); assert.equal(dueSlot(r, new Date('2026-10-23T09:00:00Z')), null)
  const la = { ...r, tz: 'America/Los_Angeles' }; assert.equal(dueSlot(la, new Date('2026-10-23T15:05:00Z')), 'morning') // 08:05 PDT
  assert.equal(dueSlot(r, new Date('2026-10-23T10:00:00Z'), { slot: 'morning', wide: true }), 'morning')
  assert.equal(dueSlot(r, new Date('2026-10-23T15:00:00Z'), { slot: 'morning', wide: true }), null) })
test('messages rotate, localised, name placeholder only', () => { const r = parseSub({ subscription: sub, tz: 'UTC', lang: 'fr' }), seen = new Set()
  for (let d = 0; d < 14; d++) { const m = message(r, 'morning', new Date(Date.UTC(2026, 9, 1 + d, 8))); assert.ok(m.t.includes('{name}')); assert.ok(m.r.startsWith('/?')); seen.add(m.b) }
  assert.equal(seen.size, 14); assert.equal(message(r, 'evening', new Date()).love, 'ma belle') })
