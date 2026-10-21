import { cleanName } from './name.js'
import { tx, LOCALE } from './i18n.js'
import { isNative, scheduleNative } from './native'
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
// ── local-date helpers (never UTC) ──
export const keyOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x }
export const diffDays = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5)
export const fmt = (d, o = { month: 'short', day: 'numeric' }) => d.toLocaleDateString(LOCALE, o)
export const SIGNS = [
  { k: 'mucus', t: tx("Egg-white mucus"), d: tx("Clear, slippery & stretchy"), pts: 3 },
  { k: 'twinge', t: tx("One-sided twinge"), d: tx("A mild ache low on one side"), pts: 2 },
  { k: 'bbt', t: tx("Temp rise"), d: tx("Morning BBT up ~0.2–0.5°C"), pts: 2 },
  { k: 'lh', t: tx("Positive LH test"), d: tx("Surge detected"), pts: 3 },
  { k: 'libido', t: tx("Feeling frisky"), d: tx("Desire naturally rises"), pts: 1 },
]
const arr = x => Array.isArray(x) ? x : []
const isKey = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
// repair entries from older or hand-edited backups so a missing field can never blank a screen
export const normalize = s => ({ ...s,
  periods: arr(s?.periods).filter(p => p && isKey(p.start)).map((p, i) => ({ flow: 'Medium', note: '', ...p, id: p.id || `p${i}-${p.start}`, end: isKey(p.end) ? p.end : null, symptoms: arr(p.symptoms).filter(x => typeof x === 'string') })),
  ovulations: arr(s?.ovulations).filter(o => o && isKey(o.date)).map((o, i) => ({ note: '', ...o, id: o.id || `o${i}-${o.date}`, signs: arr(o.signs).filter(x => typeof x === 'string') })),
  signs: s?.signs && typeof s.signs === 'object' && !Array.isArray(s.signs) ? s.signs : {} })
const load = () => { try { const s = JSON.parse(localStorage.getItem('sf-cycle')); if (s) return normalize(s) } catch {}
  let signs = {}; try { signs = JSON.parse(localStorage.getItem('sf-ov-logs')) || {} } catch {} // migrate the old sign logger
  return { periods: [], ovulations: [], signs } }
const loadProfile = () => { let p = {}; try { p = JSON.parse(localStorage.getItem('sf-profile')) || {} } catch {}
  // older builds saved a sample name as the default; ask for her own instead
  if (p.name && p.name === ['C','heensum'].join('') && !localStorage.getItem('sf-name-set')) p.name = ''
  return { name: cleanName(p.name), cycleLen: +p.cycleLen || 28, periodLen: +p.periodLen || 5, examReminder: localStorage.getItem('sf-reminder') === '1', periodReminder: localStorage.getItem('sf-period-reminder') === '1', ovulationReminder: localStorage.getItem('sf-ov-reminder') === '1' } }
export const useName = () => useContext(Ctx).profile.name || tx('love')
const uid = () => Math.random().toString(36).slice(2, 9)

export function computeCycle({ periods, ovulations }, now = new Date(), prefs = {}) {
  const defLen = Math.min(45, Math.max(21, +prefs.cycleLen || 28)), pLen = Math.min(10, Math.max(2, +prefs.periodLen || 5))
  const ps = [...periods].sort((a, b) => a.start.localeCompare(b.start))
  const lens = ps.slice(1).map((p, i) => diffDays(parseKey(p.start), parseKey(ps[i].start))).filter(n => n >= 18 && n <= 50)
  const sample = ps.length === 0
  const len = lens.length ? Math.round(lens.slice(-6).reduce((a, b) => a + b, 0) / lens.slice(-6).length) : defLen
  const start = sample ? addDays(now, -13) : parseKey(ps.at(-1).start)
  const rawDay = diffDays(now, start) + 1
  const day = Math.max(1, Math.min(rawDay, len))
  const loggedOv = ovulations.map(o => parseKey(o.date)).filter(d => { const n = diffDays(d, start); return n >= 8 && n < len - 3 }).sort((a, b) => b - a)[0]
  const ov = loggedOv ? diffDays(loggedOv, start) + 1 : Math.max(8, len - 14)
  const fertile = [Math.max(1, ov - 5), ov + 1]
  const phase = day <= pLen ? 0 : day <= ov - 2 ? 1 : day <= ov + 2 ? 2 : 3
  // ── calendar marks ──
  const logged = new Map() // key -> period entry
  ps.forEach((p, i) => { const a = parseKey(p.start), last = i === ps.length - 1
    const b = p.end ? parseKey(p.end) : addDays(a, Math.min(pLen - 1, Math.max(0, last ? diffDays(now, a) : pLen - 1)))
    for (let d = a; d <= b; d = addDays(d, 1)) logged.set(keyOf(d), p) })
  const predicted = new Set(), fertileSet = new Set(), ovPred = new Set()
  for (let n = 0; n < 4; n++) { const s0 = addDays(start, n * len), o = n === 0 ? ov : Math.max(8, len - 14)
    if (n > 0 || sample) for (let k = 0; k < pLen; k++) { const d = addDays(s0, k); if (n > 0 || sample) predicted.add(keyOf(d)) }
    for (let k = o - 5; k <= o + 1; k++) fertileSet.add(keyOf(addDays(s0, k - 1)))
    if (!(n === 0 && loggedOv)) ovPred.add(keyOf(addDays(s0, o - 1))) }
  const ovLogged = new Set(ovulations.map(o => o.date))
  // cycle day + phase for any date (based on the latest logged/predicted start on or before it)
  const starts = [...ps.map(p => parseKey(p.start)), ...[1, 2, 3].map(n => addDays(start, n * len))]
  const infoFor = k => { const d = parseKey(k); let s0 = sample ? addDays(start, Math.floor(diffDays(d, start) / len) * len) : starts.filter(x => x <= d).sort((a, b) => b - a)[0]
    if (!s0) return null; const cd = diffDays(d, s0) + 1, o = diffDays(s0, start) === 0 ? ov : Math.max(8, len - 14)
    return { cd, phase: cd <= 5 ? 0 : cd <= o - 2 ? 1 : cd <= o + 2 ? 2 : 3 } }
  return { logged, predicted, fertileSet, ovPred, ovLogged, infoFor, sample, len, start, day, rawDay, late: Math.max(0, rawDay - len), ov, ovConfirmed: !!loggedOv, fertile, phase,
    nextPeriod: addDays(start, len), toPeriod: len - day + 1, ovDate: addDays(start, ov - 1), lens, periods: ps }
}

const Ctx = createContext(null)
export function CycleProvider({ children }) {
  const [data, setData] = useState(load)
  const [sheet, setSheet] = useState(null) // { kind: 'period'|'ovulation', entry? }
  const [toast, setToast] = useState('')
  useEffect(() => { localStorage.setItem('sf-cycle', JSON.stringify(data)) }, [data])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])
  // saving merges into an existing entry instead of duplicating (same id, or a new log starting inside a logged period)
  const savePeriod = useCallback(e => { let out = e; setData(d => {
    const inside = !e.id && d.periods.find(p => p.start === e.start || (p.start <= e.start && (p.end || p.start) >= e.start))
    const id = e.id || inside?.id
    out = id ? { ...e, id, symptoms: [...new Set([...(inside?.symptoms || []), ...e.symptoms])], note: e.note || inside?.note || '' } : { ...e, id: uid() }
    return { ...d, periods: id ? d.periods.map(p => p.id === id ? out : p) : [...d.periods, out] } }); return out }, [])
  const saveOvulation = useCallback(e0 => setData(d => { let e = e0
    const signs = { ...d.signs }, same = !e.id && d.ovulations.find(o => o.date === e.date)
    if (same) e = { ...e, id: same.id, signs: [...new Set([...same.signs, ...e.signs])], temp: e.temp || same.temp }
    const prev = e.id ? d.ovulations.find(o => o.id === e.id) : null
    if (prev && e0.id) signs[prev.date] = (signs[prev.date] || []).filter(k => !prev.signs.includes(k))
    signs[e.date] = [...new Set([...(signs[e.date] || []), ...e.signs])] // one source of truth with the sign logger
    return { ...d, signs, ovulations: prev ? d.ovulations.map(o => o.id === e.id ? e : o) : [...d.ovulations, { ...e, id: uid() }] } }), [])
  const remove = useCallback((kind, id) => setData(d => ({ ...d, [kind]: d[kind].filter(x => x.id !== id) })), [])
  const toggleSign = useCallback((k, day = keyOf()) => setData(d => { const t = d.signs[day] || []; return { ...d, signs: { ...d.signs, [day]: t.includes(k) ? t.filter(x => x !== k) : [...t, k] } } }), [])
  const [profile, setProfileRaw] = useState(loadProfile)
  useEffect(() => { localStorage.setItem('sf-profile', JSON.stringify({ name: profile.name, cycleLen: profile.cycleLen, periodLen: profile.periodLen })); localStorage.setItem('sf-reminder', profile.examReminder ? '1' : '0'); localStorage.setItem('sf-period-reminder', profile.periodReminder ? '1' : '0'); localStorage.setItem('sf-ov-reminder', profile.ovulationReminder ? '1' : '0') }, [profile])
  // in the native app, reminders are real scheduled local notifications
  const setProfile = useCallback(patch => setProfileRaw(p => ({ ...p, ...patch })), [])
  const c = useMemo(() => computeCycle(data, new Date(), profile), [data, profile.cycleLen, profile.periodLen])
  useEffect(() => { if (isNative) scheduleNative({ profile, c }) }, [profile.periodReminder, profile.ovulationReminder, profile.examReminder, keyOf(c.nextPeriod), keyOf(c.ovDate), c.sample])
  // period-coming reminder: a local notification while the app is open or installed (no server)
  useEffect(() => { if (isNative || !profile.periodReminder || c.sample || c.toPeriod > 2) return
    const k = keyOf(c.nextPeriod); if (localStorage.getItem('sf-period-notified') === k) return
    if ('Notification' in window && Notification.permission === 'granted') { try { new Notification('Softflow', { body: tx("Your period may start in about {0} day{1}. Pack something soft for you, love.", [c.toPeriod, c.toPeriod > 1 ? 's' : '']), icon: '/icon-192.png' }) } catch {} }
    localStorage.setItem('sf-period-notified', k) }, [profile.periodReminder, c])
  const value = useMemo(() => ({ ...data, c, savePeriod, saveOvulation, remove, toggleSign, profile, setProfile }), [data, c, profile])
  const open = useCallback((kind, entry) => setSheet({ kind, entry }), []), close = useCallback(() => setSheet(null), [])
  const ui = useMemo(() => ({ sheet, open, close, toast, say: setToast }), [sheet, toast])
  return <Ctx.Provider value={value}><UICtx.Provider value={ui}>{children}</UICtx.Provider></Ctx.Provider>
}
const UICtx = createContext(null)
export const useCycle = () => useContext(Ctx)
export const useCycleUI = () => useContext(UICtx)
