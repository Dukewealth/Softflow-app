import test from 'node:test'; import assert from 'node:assert/strict'
import { cleanName, limitName, isSubmitKey, NAME_INPUT, NAME_MAX } from '../src/name.js'

test('typing is never trimmed or reshaped per keystroke', () => {
  for (const s of ['A', 'Am', 'Ama ', 'Ama  G', ' a', 'Renée', 'Muñoz', 'Zoë 💜', '']) assert.equal(limitName(s), s)
})
test('length limit counts characters, not UTF-16 units, so emoji are never split', () => {
  const long = '💜'.repeat(30); const out = limitName(long)
  assert.equal([...out].length, NAME_MAX); assert.ok(!/[\uD800-\uDBFF]$/.test(out))
  assert.equal(limitName('Maximiliana Alexandrina Wolfeschlegel'), 'Maximiliana Alexandrina ')
})
test('saving tidies spaces, keeps accents, emoji and capitals', () => {
  assert.equal(cleanName('  amara   grace  '), 'amara grace')
  assert.equal(cleanName('Renée Muñoz 💜'), 'Renée Muñoz 💜')
  assert.equal(cleanName('Rene\u0301e'), 'Renée') // decomposed accent from some keyboards
  assert.equal(cleanName('Ama\nra\t'), 'Amara')
  assert.equal(cleanName('   '), ''); assert.equal(cleanName(undefined), '')
  assert.equal(cleanName('Maximiliana Alexandrina Wolfeschlegel'), 'Maximiliana Alexandrina')
})
test('Enter during IME composition does not submit', () => {
  assert.equal(isSubmitKey({ key: 'Enter', nativeEvent: { isComposing: true } }), false)
  assert.equal(isSubmitKey({ key: 'Enter', keyCode: 229, nativeEvent: {} }), false)
  assert.equal(isSubmitKey({ key: 'Enter', keyCode: 13, nativeEvent: { isComposing: false } }), true)
  assert.equal(isSubmitKey({ key: 'a', nativeEvent: {} }), false)
})
test('name inputs ask for the right keyboard', () => {
  assert.equal(NAME_INPUT.autoCapitalize, 'words'); assert.equal(NAME_INPUT.autoComplete, 'given-name'); assert.equal(NAME_INPUT.autoCorrect, 'off'); assert.equal(NAME_INPUT.spellCheck, false)
})
