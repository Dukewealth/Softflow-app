import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createVoice } from '../src/voiceCore.js'
function fakeWeb() { const log = []; class U { constructor(t) { this.text = t } }
  return { log, W: { Utterance: U, synth: { paused: false, cancel: () => log.push('cancel'), resume: () => log.push('resume'), speak: u => { log.push('speak:' + u.text); u.onend?.() } } } } }
const base = o => createVoice({ isNative: () => false, getNative: () => Promise.reject(), getWeb: () => null, lang: () => 'fr-FR', isOn: () => true, ...o })
test('web: speaks synchronously inside the tap (no await before speak)', () => {
  const { log, W } = fakeWeb(); const v = base({ getWeb: () => W })
  assert.equal(v.speak('Chaleur sur le ventre'), true); assert.deepEqual(log, ['cancel', 'speak:Chaleur sur le ventre'])
})
test('web: off switch means silence', () => { const { log, W } = fakeWeb(); const v = base({ getWeb: () => W, isOn: () => false }); assert.equal(v.speak('x'), false); assert.equal(log.length, 0) })
test('no TTS at all: fails quietly and still calls onEnd', () => { let ended = 0; assert.equal(base().speak('x', () => ended++), false); assert.equal(ended, 1) })
test('native: uses the plugin with the right language', async () => {
  const calls = []; const T = { stop: async () => calls.push('stop'), speak: async o => calls.push(o) }
  const v = base({ isNative: () => true, getNative: () => Promise.resolve(T) }); v.speak('Hola')
  await new Promise(r => setTimeout(r, 0)); assert.equal(calls[0], 'stop'); assert.equal(calls[1].text, 'Hola'); assert.equal(calls[1].lang, 'fr-FR')
})
test('native: plugin failure falls back to web speech', async () => {
  const { log, W } = fakeWeb(); const T = { stop: async () => {}, speak: async () => { throw new Error('no engine') } }
  const v = base({ isNative: () => true, getNative: () => Promise.resolve(T), getWeb: () => W }); v.speak('Hello')
  await new Promise(r => setTimeout(r, 5)); assert.ok(log.includes('speak:Hello'))
})
test('a newer line cancels the older one', async () => {
  const said = []; const T = { stop: async () => {}, speak: async o => said.push(o.text) }
  const v = base({ isNative: () => true, getNative: () => Promise.resolve(T) }); v.speak('one'); v.speak('two')
  await new Promise(r => setTimeout(r, 5)); assert.deepEqual(said, ['two'])
})
// pre-rendered clips
const fakeAudio = (log, { reject = false } = {}) => class { constructor(u) { this.src = u; log.push('new:' + u); fakeAudio.last = this } play() { log.push('play:' + this.src); return reject ? Promise.reject(new Error('blocked')) : Promise.resolve() } pause() { log.push('pause') } }
test('clip: plays the pre-rendered file synchronously in the tap, onEnd after it ends', () => {
  const log = []; let ended = 0; const v = base({ getClip: t => t === 'a' ? '/voice/fr/a.webm' : null, Audio: fakeAudio(log) })
  assert.equal(v.speak('a', () => ended++), true); assert.deepEqual(log, ['new:/voice/fr/a.webm', 'play:/voice/fr/a.webm'])
  fakeAudio.last.onended(); assert.equal(ended, 1) })
test('clip: missing clip falls back to device TTS', () => { const { log, W } = fakeWeb(); const al = []
  const v = base({ getWeb: () => W, getClip: () => null, Audio: fakeAudio(al) }); v.speak('Hola'); assert.deepEqual(al, []); assert.ok(log.includes('speak:Hola')) })
test('clip: play() rejected falls back to device TTS', async () => { const { log, W } = fakeWeb(); const al = []
  const v = base({ getWeb: () => W, getClip: () => '/x.webm', Audio: fakeAudio(al, { reject: true }) }); v.speak('Hola')
  await new Promise(r => setTimeout(r, 5)); assert.ok(log.includes('speak:Hola')) })
test('clip: stop() pauses audio and the stale clip never fires onEnd', () => { const al = []; let ended = 0
  const v = base({ getClip: () => '/x.webm', Audio: fakeAudio(al) }); v.speak('a', () => ended++); const a = fakeAudio.last; v.stop()
  assert.ok(al.includes('pause')); a.onended?.(); assert.equal(ended, 0) })
test('clip: off switch means no clip either', () => { const al = []; const v = base({ isOn: () => false, getClip: () => '/x.webm', Audio: fakeAudio(al) }); assert.equal(v.speak('a'), false); assert.equal(al.length, 0) })
test('clip: one audio element is reused for later clips (stays unlocked)', () => { const al = []
  const v = base({ getClip: t => '/' + t + '.webm', Audio: fakeAudio(al) }); v.speak('a'); const a = fakeAudio.last; v.speak('b')
  assert.equal(fakeAudio.last, a); assert.equal(a.src, '/b.webm'); assert.equal(al.filter(x => x.startsWith('new:')).length, 1) })
test('clip: autoplay refusal reports blocked instead of falling back', async () => { const { log, W } = fakeWeb(); let blk = 0
  const A = class { play() { const e = new Error('no'); e.name = 'NotAllowedError'; return Promise.reject(e) } pause() {} }
  const v = base({ getWeb: () => W, getClip: () => '/x.webm', Audio: A }); v.speak('Hola', null, () => blk++)
  await new Promise(r => setTimeout(r, 5)); assert.equal(blk, 1); assert.ok(!log.includes('speak:Hola')) })
test('prime unlocks the shared element with a silent clip', () => { const al = []; const v = base({ getClip: () => '/x.webm', Audio: fakeAudio(al) }); v.prime()
  assert.ok(al[0].startsWith('new:data:audio/wav')); v.speak('a'); assert.equal(al.filter(x => x.startsWith('new:')).length, 1) })
