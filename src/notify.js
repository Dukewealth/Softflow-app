// Pure planning logic for the daily check-ins (no React, no DOM): tested in tests/notify.test.mjs
// Every day, three calm notes (morning, afternoon, evening), matched to her phase (src/predict.js) and deep-linked into the app.
import { GREET, LINES, CHECKINS, INVITES, ROUTES, SLOTS, BREAST_LINE, START_LINE } from './notifyMessages.js'
import { tx } from './i18n.js'
import { phaseIndex, MODEL } from './predict.js'
export const PREFS_VERSION = 2
export const DEFAULT_PREFS = { v: PREFS_VERSION, on: true, quiet: false, morning: '08:00', afternoon: '13:30', evening: '19:30', slots: { morning: true, afternoon: true, evening: true }, asked: false, off: false }
// how far ahead to schedule: iOS keeps at most 64 pending notifications per app (we leave room for the 3 cycle reminders)
export const DAYS_AHEAD = { ios: 18, android: 30, web: 2 }
const DAY = 864e5
const mid = d => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const diff = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / DAY)
export const dayNum = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)
const okTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '')

// v1 → v2: daily check-ins are on for everyone, except people who explicitly said no before
// (turned them off, or answered "Not now"). Times they changed are kept; the old 13:00 default moves to 13:30.
export function migratePrefs(stored) {
  const s = stored && typeof stored === 'object' ? stored : {}
  if (s.v === PREFS_VERSION) return { ...DEFAULT_PREFS, ...s, slots: { ...DEFAULT_PREFS.slots, ...(s.slots || {}) } }
  const declined = s.off === true || (s.asked === true && s.on === false)
  return { ...DEFAULT_PREFS, ...(okTime(s.morning) ? { morning: s.morning } : {}), ...(okTime(s.afternoon) && s.afternoon !== '13:00' ? { afternoon: s.afternoon } : {}),
    ...(okTime(s.evening) ? { evening: s.evening } : {}), quiet: !!s.quiet, asked: !!s.asked, on: !declined, off: declined }
}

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
export const cycleDay = (date, { start, len = 28 }) => { const k = diff(date, start); return k < 0 ? null : (k % len) + 1 }
const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length]
const pool = phase => LINES[phase === 'pre' ? 'luteal' : phase]
// no cycle logged yet: rotate through every phase's care lines, plus a gentle invite to log a period
const NEUTRAL = Object.fromEntries(SLOTS.map(sl => [sl, ['follicular', 'ovulation', 'luteal'].flatMap(ph => LINES[ph][sl]).filter(([t, r]) => ['haven', 'log', 'grow', 'learn'].includes(r) && !/phase|cycle|period|ovulat|tender|breast|cramp|bloat|discharge|twinge|egg|PMS|temperature|craving|doctor|hormone|this week/i.test(t))]))
/**
 * compose({ phase, slot, name, day, breast }) → { title, body, route, phase, slot, line }
 * phase null = no cycle yet. `day` = dayNum(date): the line index is day % 14, so within one phase a line never repeats for 14 days.
 */
export function compose({ phase, slot, name, day, breast = false }) {
  const n = (name || '').trim() || tx('love'), s = SLOTS.indexOf(slot)
  let line
  if (breast) line = BREAST_LINE
  else if (!phase) line = day % 14 === 3 && slot === 'morning' ? START_LINE : pick(NEUTRAL[slot], day)
  else line = pick(pool(phase)[slot], day)
  const [text, to] = line
  return { title: pick(GREET[slot], day + s)(n), body: `${text} ${pick(CHECKINS[slot], day * 3 + s)} ${pick(INVITES[to], day + s)}`, route: ROUTES[to], phase: phase || 'none', slot, line: text }
}
// plan check-ins for the next `days` days from `now` (only times still in the future); ids 2000 + day*3 + slot
// avoid: times of other one-off notes (the welcome note); a check-in within 30 min of one is skipped
export function plan({ cycle, prefs = {}, name, now = new Date(), days = 21, avoid = [] }) {
  const p = migratePrefs(prefs); if (!p.on) return []
  const out = []
  for (let i = 0; i < days; i++) {
    const d = new Date(mid(now).getTime()); d.setDate(d.getDate() + i)
    const ph = cycle?.start ? phaseOn(d, cycle) : null
    if (p.quiet && ph !== 'period') continue
    const cd = cycle?.start ? cycleDay(d, cycle) : null
    SLOTS.forEach((slot, si) => { if (p.slots?.[slot] === false) return
      const t = okTime(p[slot]) ? p[slot] : DEFAULT_PREFS[slot]; const [h, m] = t.split(':').map(Number)
      const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m)
      if (at <= now || avoid.some(a => Math.abs(a - at) < 30 * 6e4)) return
      const breast = ph === 'follicular' && slot === 'afternoon' && cd === (cycle.periodLen || 5) + 3 // once a cycle, a few days after her period
      out.push({ id: 2000 + i * 3 + si, at, ...compose({ phase: ph, slot, name, day: dayNum(d), breast }) }) })
  }
  return out
}
