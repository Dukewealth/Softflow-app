import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planCard, ready, readMs, minsToSecs } from '../src/autoFlow.js'
test('minsToSecs reads EN/FR/ES labels', () => { assert.equal(minsToSecs('1 min'), 60); assert.equal(minsToSecs('3 minutes'), 180); assert.equal(minsToSecs('2 min.'), 120); assert.equal(minsToSecs(''), 0) })
test('timed card with voice waits for both clip and timer', () => { assert.deepEqual(planCard({ secs: 60, voice: true }), { waitClip: true, ms: 60000 })
  assert.equal(ready({ timerDone: true, clipDone: false }), false); assert.equal(ready({ timerDone: false, clipDone: true }), false); assert.equal(ready({ timerDone: true, clipDone: true }), true) })
test('untimed card with voice advances right after its clip', () => assert.deepEqual(planCard({ voice: true }), { waitClip: true, ms: 0 }))
test('voice off: untimed card uses reading time, timed card its timer', () => { assert.deepEqual(planCard({ voice: false, text: 'a b c' }), { waitClip: false, ms: 6000 }); assert.deepEqual(planCard({ secs: 120, voice: false }), { waitClip: false, ms: 120000 }) })
test('autoplay blocked: untimed card holds for "Tap to hear", timed card keeps its timer', () => { assert.equal(planCard({ blocked: true }).ms, null); assert.equal(planCard({ blocked: true, secs: 60 }).ms, 60000) })
test('readMs is clamped', () => { assert.equal(readMs(''), 6000); assert.equal(readMs('w '.repeat(500)), 40000) })
