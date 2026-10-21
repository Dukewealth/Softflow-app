// Pure planning logic for cycle-based daily notes (no React, no DOM): tested in tests/notify.test.mjs
import { GREET, LINES, CHECKINS, INVITES } from './notifyMessages.js'
import { tx } from './i18n.js'
import { phaseIndex, MODEL } from './predict.js'
export const DEFAULT_PREFS = { on: false, quiet: false, morning: '08:00', afternoon: '13:00', evening: '19:30', asked: false }
const DAY = 864e5
const mid = d => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const diff = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / DAY)
export const dayNum = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)
const okTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '')
// phase of a date from the cycle model: 'period' | 'follicular' | 'ovulation' | 'luteal' | 'pre'
// same boundaries as every screen (src/predict.js phaseIndex); later cycles place ovulation `luteal` days before the next period
export function phaseOn(date, { start, len = 28, periodLen = 5, ov, luteal = MODEL.luteal }) {
  const k = diff(date, start); if (k < 0) return null
  const n = Math.floor(k / len), cd = (k % len) + 1, o = n === 0 && ov ? ov : Math.max(8, len - luteal + 1)
  const i = phaseIndex(cd, o, periodLen)
  if (i === 0) return 'period'
  if (len - cd + 1 <= 2) return 'pre'
  return ['period', 'follicular', 'ovulation', 'luteal'][i]
}
const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length]
export function compose(phase, slot, name, day) {
  const n = (name || '').trim() || tx('love'), key = phase === 'period' ? `period-${slot}` : phase
  const s = ['morning', 'afternoon', 'evening'].indexOf(slot)
  const route = phase === 'period' ? '/?tab=relief' : '/?tab=rhythm'
  return { title: GREET[slot](n), body: `${pick(LINES[key], day)} ${pick(CHECKINS, day * 3 + s)} ${pick(INVITES[phase === 'period' ? 'relief' : 'cycle'], day + s)}`, route, phase, slot }
}
// plan notes for the next `days` days from `now` (only times still in the future)
export function plan({ cycle, prefs = {}, name, now = new Date(), days = 21 }) {
  const p = { ...DEFAULT_PREFS, ...prefs }; if (!p.on || !cycle?.start) return []
  const out = []
  for (let i = 0; i < days; i++) {
    const d = new Date(mid(now).getTime()); d.setDate(d.getDate() + i)
    const ph = phaseOn(d, cycle); if (!ph) continue
    if (p.quiet && ph !== 'period') continue
    const slots = ph === 'period' ? ['morning', 'afternoon', 'evening'] : ['morning']
    slots.forEach((slot, si) => { const t = okTime(p[slot]) ? p[slot] : DEFAULT_PREFS[slot]; const [h, m] = t.split(':').map(Number)
      const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m)
      if (at <= now) return
      out.push({ id: 2000 + i * 3 + si, at, ...compose(ph, slot, name, dayNum(d)) }) })
  }
  return out
}
