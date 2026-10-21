// Backtest on synthetic histories: mean absolute error (days) of next-period start and ovulation, old vs new model.
// Synthetic, not real users: it shows the method behaves as intended, not real-world accuracy. Seeded, so repeatable.
// Run: node scripts/predict/backtest.mjs
import { predict, keyOf, addDays, diffDays } from '../../src/predict.js'
import { legacy } from './legacy.mjs'
let seed = 20261021; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32
const gauss = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()) }
const PROFILES = {
  regular: { mean: [26, 31], foll: 1.5, lut: 1.0, miss: 0 },
  typical: { mean: [25, 34], foll: 3.0, lut: 1.2, miss: 0.04 },
  irregular: { mean: [28, 40], foll: 7.0, lut: 1.5, miss: 0.06 },
}
function woman(p) {
  const L = Math.min(16, Math.max(9, Math.round(12.4 + gauss() * 1.6))) // personal luteal, centred on Bull 2019 (12.4 days)
  const follMean = p.mean[0] + rnd() * (p.mean[1] - p.mean[0]) - L
  let d = new Date(2024, 0, 1 + Math.floor(rnd() * 28)); const cyc = []
  for (let i = 0; i < 16; i++) { const f = Math.max(7, Math.round(follMean + gauss() * p.foll)), l = Math.max(9, Math.round(L + gauss() * p.lut))
    cyc.push({ start: d, ov: addDays(d, f), next: addDays(d, f + l) }); d = addDays(d, f + l) }
  return cyc
}
const N = 400, res = {}
for (const [name, p] of Object.entries(PROFILES)) {
  const e = { oldStart: [], newStart: [], oldOv: [], newOv: [], newLhStart: [], inWindow: 0, width: [], ovInFertile: 0, oldOvInFertile: 0, n: 0 }
  for (let w = 0; w < N; w++) { const cyc = woman(p)
    for (const k of [1, 2, 4, 8, 12]) { // predict cycle k from the k earlier starts (some logs missed)
      const hist = cyc.slice(0, k + 1).filter((c, i) => i === k || rnd() >= p.miss)
      const periods = hist.map(c => ({ start: keyOf(c.start), end: keyOf(addDays(c.start, 4)) })), cur = cyc[k], now = cur.start
      const o = legacy({ periods }, now), nw = predict({ periods }, now, {})
      e.oldStart.push(Math.abs(diffDays(o.nextPeriod, cur.next))); e.newStart.push(Math.abs(diffDays(nw.nextPeriod, cur.next)))
      e.oldOv.push(Math.abs(diffDays(o.ovDate, cur.ov))); e.newOv.push(Math.abs(diffDays(nw.ovDate, cur.ov)))
      if (cur.next >= nw.earliest && cur.next <= nw.latest) e.inWindow++
      e.width.push(diffDays(nw.fertileEnd, nw.fertileStart) + 1)
      if (cur.ov >= nw.fertileStart && cur.ov <= nw.fertileEnd) e.ovInFertile++
      if (cur.ov >= o.fertile[0] && cur.ov <= o.fertile[1]) e.oldOvInFertile++
      // with LH tests: a positive test the day before ovulation, checked two days after ovulation
      const signs = { [keyOf(addDays(cur.ov, -1))]: ['lh'] }
      const lh = predict({ periods, signs }, addDays(cur.ov, 2), {})
      e.newLhStart.push(Math.abs(diffDays(lh.nextPeriod, cur.next))); e.n++ } }
  const mae = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), pct = x => Math.round(100 * x / e.n) + '%'
  res[name] = { cases: e.n, 'next start MAE old': mae(e.oldStart), 'next start MAE new': mae(e.newStart), 'next start MAE new + LH test': mae(e.newLhStart),
    'ovulation MAE old': mae(e.oldOv), 'ovulation MAE new': mae(e.newOv), 'start inside new window': pct(e.inWindow), 'ovulation inside fertile window old': pct(e.oldOvInFertile), 'ovulation inside fertile window new': pct(e.ovInFertile), 'new fertile window days (old: 7)': mae(e.width) }
}
console.table(res)
export default res
