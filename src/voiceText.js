// What each voice-guided item says, in one place, so the app and the clip renderer (scripts/voice/) build identical text.
// Clips are keyed by clipId(lang, text): change a text and its clip id changes, so the renderer re-records it.
export const stepLine = st => `${st[1]}. ${st[2]}`
export const flagsLine = (title, flags) => `${title}. ${flags.join('. ')}`
export const lessonLine = l => [l.t, ...l.b].join('. ')
export const examLine = s => `${s.t}. ${s.d}`
export const factLine = f => `${f.t}. ${f.b}`
// FNV-1a 32-bit, hex: tiny, stable, same in Node and the browser
export function clipId(lang, text) { let h = 0x811c9dc5; const s = `${lang}|${text}`
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, '0') }
