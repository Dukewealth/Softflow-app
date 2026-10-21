// Softflow prediction engine: one pure, on-device source of truth for cycle, period and ovulation estimates.
// No React, no DOM, no network. Method and references: docs/PREDICTIONS.md. Tests: tests/predict.test.mjs.
// All date math uses local calendar dates (y-m-d), never raw milliseconds, so DST and leap years can't shift a day.
export const keyOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x }
export const diffDays = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5)
const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export const MODEL = {
  minCycle: 15, maxCycle: 60,       // a gap outside this is a missed log or a non-period bleed, not a cycle
  madK: 2.5,                        // outlier cut: > 2.5 robust SDs (1.4826·MAD) from her median
  recent: 12, decay: 0.85,          // last 12 cycles, each older cycle counts 15% less
  priorLen: 28, priorWeight: 1,     // onboarding answer (or 28) acts like one extra cycle until 3 are logged
  priorSd: 3.5, priorSdWeight: 2,   // typical cycle-to-cycle spread before we know hers
  luteal: 13, lutealRange: 2,       // ovulation ≈ 13 days (11–15) before the next period (Bull 2019: mean 12.4–13.3, mode 13)
  lutealMin: 9, lutealMax: 18,
  mergeGap: 10,                     // two period starts closer than this are the same bleed
  normal: [21, 35], irregularRange: 9, // ACOG adult range; FIGO: variation of more than 7–9 days
}
const median = a => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const has = (arr, k) => Array.isArray(arr) && arr.includes(k)

// clean, sorted period starts; overlapping or near-duplicate logs are merged into one bleed
export function cleanPeriods(periods = []) {
  const ps = periods.filter(p => p && /^\d{4}-\d{2}-\d{2}$/.test(p.start)).map(p => ({ ...p })).sort((a, b) => a.start.localeCompare(b.start))
  const out = []
  for (const p of ps) { const prev = out.at(-1)
    if (prev) { const gap = diffDays(parseKey(p.start), parseKey(prev.start)), prevEnd = prev.end && prev.end >= prev.start ? prev.end : prev.start
      if (gap < MODEL.mergeGap || p.start <= prevEnd) { if (p.end && (!prev.end || p.end > prev.end)) prev.end = p.end; prev.merged = (prev.merged || 1) + 1; continue } }
    if (p.end && p.end < p.start) p.end = null
    out.push(p) }
  return out
}

// cycle lengths she has completed, with outliers marked (kept for history, not used for the estimate)
export function cycleLengths(ps) {
  const raw = ps.slice(1).map((p, i) => ({ start: ps[i].start, len: diffDays(parseKey(p.start), parseKey(ps[i].start)) }))
  const inRange = raw.filter(c => c.len >= MODEL.minCycle && c.len <= MODEL.maxCycle)
  const m = median(inRange.map(c => c.len)), mad = median(inRange.map(c => Math.abs(c.len - m)))
  const cut = MODEL.madK * Math.max(1.4826 * mad, 1.5) // floor so a very steady history doesn't reject a 2-day wobble
  // a far-off value is kept if it repeats (≥2 cycles within 2 days of each other): that's a real shift, not a stray log
  const repeats = c => inRange.filter(o => Math.abs(o.len - c.len) <= 2).length >= 2
  return raw.map(c => ({ ...c, used: c.len >= MODEL.minCycle && c.len <= MODEL.maxCycle && (inRange.length < 3 || Math.abs(c.len - m) <= cut || repeats(c)) }))
}

// ── ovulation signals within one cycle [from, to) ──
// LH: ovulation ~1 day after the first positive test. BBT: first day of a 3-over-6 shift (three readings above the
// highest of the previous six, the third ≥0.2°C above it) → ovulation the day before. Mucus: last egg-white day (peak day).
export function ovulationSignal({ ovulations = [], signs = {} }, from, to) {
  const inC = k => k >= keyOf(from) && k < keyOf(to)
  const lh = new Set(), mucus = new Set(), temps = new Map(), manual = []
  for (const [k, list] of Object.entries(signs || {})) if (inC(k)) { if (has(list, 'lh')) lh.add(k); if (has(list, 'mucus')) mucus.add(k) }
  for (const o of ovulations) { if (!o?.date || !inC(o.date)) continue
    if (has(o.signs, 'lh') || o.confidence === 'lh') lh.add(o.date)
    if (has(o.signs, 'mucus')) mucus.add(o.date)
    const t = parseFloat(String(o.temp ?? '').replace(',', '.')); if (t >= 35 && t <= 38.5) temps.set(o.date, t)
    manual.push(o.date) }
  const early = addDays(from, 6) // nothing before cycle day 7 counts as this cycle's ovulation
  const ok = k => parseKey(k) >= early
  const lhK = [...lh].filter(ok).sort()[0]
  if (lhK) return { date: addDays(parseKey(lhK), 1), source: 'lh' }
  const tk = [...temps.keys()].sort()
  for (let i = 6; i + 2 < tk.length; i++) { const prev = tk.slice(i - 6, i).map(k => temps.get(k)), cover = Math.max(...prev)
    const three = [0, 1, 2].map(j => temps.get(tk[i + j]))
    const span = diffDays(parseKey(tk[i + 2]), parseKey(tk[i - 6]))
    if (span <= 12 && three.every(t => t > cover) && three[2] >= cover + 0.2 - 1e-9) { const d = addDays(parseKey(tk[i]), -1); if (d >= early) return { date: d, source: 'bbt' } } }
  const mk = [...mucus].filter(ok).sort().at(-1)
  if (mk) return { date: parseKey(mk), source: 'mucus' }
  const mn = manual.filter(ok).sort().at(-1)
  if (mn) return { date: parseKey(mn), source: 'logged' }
  return null
}

/**
 * predict(data, now, prefs) → the whole forecast.
 * data: { periods:[{start,end?}], ovulations:[{date,signs,temp,confidence}], signs:{ 'y-m-d': ['lh','mucus',…] } }
 * prefs: { cycleLen, periodLen } from onboarding/Profile.
 */
export function predict(data = {}, now = new Date(), prefs = {}) {
  const today = day0(now)
  const prior = clamp(+prefs.cycleLen || MODEL.priorLen, 21, 45)
  const ps = cleanPeriods(data.periods || [])
  const sample = ps.length === 0
  const cyc = cycleLengths(ps), used = cyc.filter(c => c.used).slice(-MODEL.recent)
  const n = used.length
  // recency-weighted mean, shrunk toward her onboarding answer while history is short
  const w0 = n >= 3 ? 0 : MODEL.priorWeight // her answer only matters until she has 3 cycles of her own
  let sw = w0, sx = w0 * prior
  used.forEach((c, i) => { const w = MODEL.decay ** (n - 1 - i); sw += w; sx += w * c.len })
  const lenExact = sx / sw, len = Math.round(lenExact)
  const lens = used.map(c => c.len)
  const m = median(lens), robustSd = n >= 2 ? 1.4826 * median(lens.map(x => Math.abs(x - m))) : 0
  const sampleSd = n >= 2 ? Math.sqrt(lens.reduce((a, x) => a + (x - lens.reduce((p, q) => p + q, 0) / n) ** 2, 0) / (n - 1)) : 0
  const obsSd = Math.max(robustSd, Math.min(sampleSd, robustSd * 1.5 + 1))
  const sd = Math.sqrt((n * obsSd ** 2 + MODEL.priorSdWeight * MODEL.priorSd ** 2) / (n + MODEL.priorSdWeight))
  const spread = clamp(Math.round(sd), 1, 10)
  // period length: her own logged bleeds (with an end date), else her answer
  const bleeds = ps.filter(p => p.end).map(p => diffDays(parseKey(p.end), parseKey(p.start)) + 1).filter(x => x >= 1 && x <= 12)
  const periodLen = clamp(Math.round(bleeds.length >= 2 ? median(bleeds.slice(-6)) : +prefs.periodLen || 5), 2, 10)
  // her own luteal length, learned from past cycles with an ovulation signal
  const lut = []
  for (let i = 0; i + 1 < ps.length; i++) { const a = parseKey(ps[i].start), b = parseKey(ps[i + 1].start)
    const s = ovulationSignal(data, a, b); if (!s) continue
    const L = diffDays(b, s.date); if (L >= MODEL.lutealMin && L <= MODEL.lutealMax && s.source !== 'logged') lut.push(L) }
  const luteal = Math.round((MODEL.luteal * 2 + lut.reduce((a, x) => a + x, 0)) / (2 + lut.length))
  const lutealRange = lut.length >= 3 ? 1 : MODEL.lutealRange
  // current cycle
  const start = sample ? addDays(today, -13) : parseKey(ps.at(-1).start)
  const rawDay = diffDays(today, start) + 1
  const sig = sample ? null : ovulationSignal(data, start, addDays(today, 1))
  let nextPeriod, earliest, latest, ovDate, ovSource = 'estimated'
  if (sig && diffDays(sig.date, start) + 1 < len + spread) {
    // ovulation seen this cycle: the next period follows her luteal phase, which is far steadier than the follicular phase
    ovDate = sig.date; ovSource = sig.source
    const conf = sig.source === 'logged' ? Math.max(lutealRange, 2) + 1 : lutealRange
    nextPeriod = addDays(ovDate, luteal); earliest = addDays(nextPeriod, -conf); latest = addDays(nextPeriod, conf)
  } else {
    nextPeriod = addDays(start, len); earliest = addDays(nextPeriod, -spread); latest = addDays(nextPeriod, spread)
    ovDate = addDays(nextPeriod, -luteal)
    const minOv = addDays(start, 7); if (ovDate < minOv) ovDate = minOv
  }
  // independent errors (cycle length and luteal length) add in quadrature
  const ovSpread = ovSource === 'estimated' ? clamp(Math.round(Math.sqrt(sd ** 2 + lutealRange ** 2) * 0.75), 1, 8) : 0
  const ovEarliest = addDays(ovDate, -ovSpread), ovLatest = addDays(ovDate, ovSpread)
  const fertileStart = addDays(ovEarliest, -5), fertileEnd = ovLatest
  const late = sample ? 0 : Math.max(0, diffDays(today, nextPeriod)) // days past the most likely date
  const pastWindow = sample ? 0 : Math.max(0, diffDays(today, latest))
  // confidence from how much history she has and how steady it is
  const confidence = sample || n < 2 ? 'low' : n >= 6 && obsSd <= 2 ? 'high' : n >= 3 && obsSd <= 4 ? 'medium' : 'low'
  const range = n ? Math.max(...lens) - Math.min(...lens) : 0
  const outside = lens.filter(x => x < MODEL.normal[0] || x > MODEL.normal[1]).length
  const irregular = n >= 3 && (range > MODEL.irregularRange || outside >= 2 || m < MODEL.normal[0] || m > MODEL.normal[1])
  return { sample, periods: ps, cycles: cyc, lens, n, len, lenExact, sd: obsSd, spread, periodLen, luteal, lutealRange, lutealLearned: lut.length,
    ovSpread, start, rawDay, nextPeriod, earliest, latest, ovDate, ovEarliest, ovLatest, ovSource, ovConfirmed: ovSource !== 'estimated',
    fertileStart, fertileEnd, late, pastWindow, toPeriod: Math.max(0, diffDays(nextPeriod, today)), confidence,
    irregular, irregularWhy: !irregular ? null : range > MODEL.irregularRange ? 'variable' : m < MODEL.normal[0] || outside >= 2 && lens.filter(x => x < MODEL.normal[0]).length >= 2 ? 'short' : 'long' }
}

// phase for a cycle day with this cycle's ovulation day `ov` (cycle-day number) — shared by every screen and the notifier
// 0 menstrual · 1 follicular · 2 ovulatory (ov−1 … ov+2) · 3 luteal
export const phaseIndex = (cd, ov, periodLen = 5) => cd <= periodLen ? 0 : cd <= ov - 2 ? 1 : cd <= ov + 2 ? 2 : 3
