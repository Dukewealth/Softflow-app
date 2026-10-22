// Pure rules for hands-free card playback (unit-tested in tests/autoFlow.test.mjs).
// A card advances when BOTH its timer (if any) has run out AND its voice clip has finished, then after a short breath.
export const PAUSE_MS = 1500
// reading time for a card with no timer when voice is off: ~3 words/s, 6–40 s
export const readMs = text => Math.min(40000, Math.max(6000, Math.round(String(text || '').split(/\s+/).filter(Boolean).length / 3 * 1000)))
// "1 min", "2 min", "3 minutes" -> seconds (works for EN/FR/ES labels)
export const minsToSecs = label => { const m = String(label || '').match(/\d+(?:[.,]\d+)?/); return m ? Math.round(parseFloat(m[0].replace(',', '.')) * 60) : 0 }
// plan for one card: wait for the clip? how long must the timer run?
export function planCard({ secs = 0, voice = true, blocked = false, text = '' }) {
  if (blocked) return { waitClip: false, ms: secs ? secs * 1000 : null }        // untimed + blocked: hold until "Tap to hear"
  if (voice) return { waitClip: true, ms: secs ? secs * 1000 : 0 }
  return { waitClip: false, ms: secs ? secs * 1000 : readMs(text) }
}
export const ready = ({ timerDone, clipDone }) => !!timerDone && !!clipDone
