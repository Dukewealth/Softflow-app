// The pre-2026-10 prediction math (from the old computeCycle), kept only so the backtest can compare old vs new.
import { parseKey, addDays, diffDays } from '../../src/predict.js'
export function legacy({ periods }, now, prefs = {}) {
  const defLen = Math.min(45, Math.max(21, +prefs.cycleLen || 28))
  const ps = [...periods].sort((a, b) => a.start.localeCompare(b.start))
  const lens = ps.slice(1).map((p, i) => diffDays(parseKey(p.start), parseKey(ps[i].start))).filter(n => n >= 18 && n <= 50)
  const len = lens.length ? Math.round(lens.slice(-6).reduce((a, b) => a + b, 0) / lens.slice(-6).length) : defLen
  const start = parseKey(ps.at(-1).start), ov = Math.max(8, len - 14)
  return { nextPeriod: addDays(start, len), ovDate: addDays(start, ov - 1), fertile: [addDays(start, ov - 6), addDays(start, ov)] }
}
