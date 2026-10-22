import { WEB_ICON } from './notifyIcon.js'
import { cleanName } from './name.js'
import { tx, LOCALE } from './i18n.js'
import { isNative, scheduleNative } from './native'
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { keyOf, parseKey, addDays, diffDays, predict, phaseIndex } from './predict.js'
export { keyOf, parseKey, addDays, diffDays }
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

// thin adapter over src/predict.js (the single source of truth) that adds calendar marks for the screens
export function computeCycle(data, now = new Date(), prefs = {}) {
  const P = predict(data, now, prefs), { sample, len, start, rawDay, luteal } = P, pLen = P.periodLen, ps = P.periods
  const cdOf = d => diffDays(d, start) + 1
  const day = Math.max(1, Math.min(rawDay, len)), ov = cdOf(P.ovDate)
  const fertile = [Math.max(1, cdOf(P.fertileStart)), cdOf(P.fertileEnd)]
  const phase = phaseIndex(rawDay, ov, pLen)
  // ── calendar marks ──
  const logged = new Map() // key -> period entry
  ps.forEach((p, i) => { const a = parseKey(p.start), last = i === ps.length - 1
    // a bleed logged without an end date: assume her usual length, and for the current one never past today
    const b = p.end ? parseKey(p.end) : addDays(a, Math.max(0, Math.min(pLen - 1, last ? diffDays(now, a) : pLen - 1)))
    for (let d = a; d <= b; d = addDays(d, 1)) logged.set(keyOf(d), p) })
  const predicted = new Set(), fertileSet = new Set(), ovPred = new Set()
  const add = (set, a, b) => { for (let d = a; d <= b; d = addDays(d, 1)) set.add(keyOf(d)) }
  if (sample) add(predicted, start, addDays(start, pLen - 1))
  add(fertileSet, P.fertileStart, P.fertileEnd); if (!P.ovConfirmed) ovPred.add(keyOf(P.ovDate))
  const first = P.late ? addDays(now, 1) : P.nextPeriod, future = [0, 1, 2].map(n => addDays(first, n * len))
  future.forEach(s0 => { add(predicted, s0, addDays(s0, pLen - 1)); const o = addDays(s0, len - luteal); add(fertileSet, addDays(o, -5), o); ovPred.add(keyOf(o)) })
  const ovLogged = new Set((data.ovulations || []).map(o => o.date))
  // cycle day + phase for any date (based on the latest logged/predicted start on or before it)
  const starts = [...ps.map(p => parseKey(p.start)), ...future]
  const infoFor = k => { const d = parseKey(k); let i = -1; starts.forEach((x, j) => { if (x <= d) i = j }); if (i < 0) return null
    const s0 = starts[i], cd = diffDays(d, s0) + 1, nx = starts[i + 1]
    const o = diffDays(s0, start) === 0 ? ov : (nx ? diffDays(nx, s0) : len) - luteal + 1
    return { cd, phase: phaseIndex(cd, o, pLen) } }
  return { ...P, logged, predicted, fertileSet, ovPred, ovLogged, infoFor, day, ov, fertile, phase }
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
  const today = keyOf()
  const c = useMemo(() => computeCycle(data, new Date(), profile), [data, profile.cycleLen, profile.periodLen, today])
  useEffect(() => { if (isNative) scheduleNative({ profile, c }) }, [profile.periodReminder, profile.ovulationReminder, profile.examReminder, keyOf(c.nextPeriod), keyOf(c.ovDate), c.sample])
  // period-coming reminder: a local notification while the app is open or installed (no server)
  useEffect(() => { if (isNative || !profile.periodReminder || c.sample || c.toPeriod > 2) return
    const k = keyOf(c.nextPeriod); if (localStorage.getItem('sf-period-notified') === k) return
    if ('Notification' in window && Notification.permission === 'granted') { try { new Notification('Softflow', { ...WEB_ICON, body: tx("Your period may start in about {0} day{1}. Pack something soft for you, love.", [c.toPeriod, c.toPeriod > 1 ? 's' : '']), icon: '/icon-192.png' }) } catch {} }
    localStorage.setItem('sf-period-notified', k) }, [profile.periodReminder, c])
  const value = useMemo(() => ({ ...data, c, savePeriod, saveOvulation, remove, toggleSign, profile, setProfile }), [data, c, profile])
  const open = useCallback((kind, entry) => setSheet({ kind, entry }), []), close = useCallback(() => setSheet(null), [])
  const ui = useMemo(() => ({ sheet, open, close, toast, say: setToast }), [sheet, toast])
  return <Ctx.Provider value={value}><UICtx.Provider value={ui}>{children}</UICtx.Provider></Ctx.Provider>
}
const UICtx = createContext(null)
export const useCycle = () => useContext(Ctx)
export const useCycleUI = () => useContext(UICtx)
