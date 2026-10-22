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
