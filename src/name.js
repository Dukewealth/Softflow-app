// Her name: keep what she types exactly while typing (no trimming per keystroke), tidy it only when saved.
export const NAME_MAX = 24
const cps = s => [...(s || '')] // code points, so an emoji or accent is never cut in half
// While typing: only stop at the length limit. Never trims, never moves the cursor.
export const limitName = s => { const c = cps(s); return c.length > NAME_MAX ? c.slice(0, NAME_MAX).join('') : (s || '') }
// On save (blur, Enter, Continue, Finish): trim, collapse inner spaces, cap the length, strip control characters.
export const cleanName = s => cps(String(s || '').normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, '').trim().replace(/\s+/g, ' ')).slice(0, NAME_MAX).join('').trim()
// Shared attributes for every name input: right keyboard, capital first letter, no autocorrect fighting her name.
export const NAME_INPUT = { type: 'text', name: 'given-name', autoComplete: 'given-name', autoCapitalize: 'words', autoCorrect: 'off', spellCheck: false, inputMode: 'text' }
// Enter while an IME (Japanese, Chinese, Korean, some Android keyboards) is still composing must not submit.
export const isSubmitKey = e => e.key === 'Enter' && !e.nativeEvent?.isComposing && !e.isComposing && e.keyCode !== 229
