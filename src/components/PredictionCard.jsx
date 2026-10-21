import { tx } from '../i18n.js'
import { motion } from 'framer-motion'
import { Card, Tag, TINT, rise } from './ui'
import { useCycle, fmt, diffDays } from '../cycle'
// Cycle screen: the prediction as a likely window with an honest confidence level (model: src/predict.js)
const CONF = { low: [1, "Still learning you"], medium: [2, "Fairly steady"], high: [3, "Steady pattern"] }
const SRC = { lh: d => tx("Ovulation · LH test, around {0}", [d]), bbt: d => tx("Ovulation · temperature shift, around {0}", [d]), mucus: d => tx("Ovulation · peak mucus, around {0}", [d]), logged: d => tx("Ovulation · your log, around {0}", [d]) }
const WHY = { variable: () => tx("Your cycles have been changing quite a bit lately. That’s common and often nothing to worry about, but a chat with a doctor or nurse can help you feel sure, love 💚"), short: () => tx("Your cycles have been a little shorter than usual. That’s often okay, but a chat with a doctor or nurse can help you feel sure, love 💚"), long: () => tx("Your cycles have been a little longer than usual. That’s often okay, but a chat with a doctor or nurse can help you feel sure, love 💚") }
const span = (a, b) => diffDays(b, a) === 0 ? fmt(a) : `${fmt(a)} – ${fmt(b)}`
export default function PredictionCard({ className = '' }) {
  const { c } = useCycle(), [dots, label] = CONF[c.confidence] || CONF.low
  const ovLine = c.ovConfirmed ? (SRC[c.ovSource] || SRC.logged)(fmt(c.ovDate))
    : tx("Ovulation likely {0}", [span(c.ovEarliest, c.ovLatest)])
  const basis = c.sample ? tx("Log your period and this becomes your own window.") : c.n >= 2 ? tx("From your last {0} cycles · usually {1} days, give or take {2}", [Math.min(c.n, 12), c.len, c.spread]) : tx("From your {0}-day answer for now · it sharpens with every period you log", [c.len])
  return <motion.div variants={rise} className={className}><Card className="p-4" style={{ background: TINT.lav + 'B3' }}>
    <div className="flex items-center justify-between gap-2">
      <p className="text-[11px] font-bold text-muted uppercase tracking-wide">{tx("Your next period")}</p>
      <Tag className="flex items-center gap-1.5"><span className="flex gap-0.5" aria-hidden>{[1, 2, 3].map(i => <span key={i} className={`w-1.5 h-1.5 rounded-full ${i <= dots ? 'bg-amethyst' : 'bg-amethyst/20'}`} />)}</span>{tx(label)}<span className="sr-only">{" "}{tx("confidence")}</span></Tag>
    </div>
    <p className="text-[20px] font-extrabold text-plum leading-tight mt-1.5">{c.late ? tx(c.late > 1 ? "{0} days past your likely day" : "{0} day past your likely day", [c.late]) : span(c.earliest, c.latest)}</p>
    <p className="text-[12px] text-muted mt-0.5">{c.late ? tx("Late periods happen with stress, travel or illness. Log it when it comes, love.") : tx("Most likely around {0}", [fmt(c.nextPeriod)])}</p>
    <div className="grid grid-cols-2 gap-2 mt-3">
      <div className="rounded-2xl bg-white/80 px-3 py-2.5"><p className="text-[10px] text-muted">{tx("Fertile window")}</p><p className="text-[13px] font-extrabold text-plum">{span(c.fertileStart, c.fertileEnd)}</p></div>
      <div className="rounded-2xl bg-white/80 px-3 py-2.5"><p className="text-[10px] text-muted">{tx("Ovulation")}</p><p className="text-[13px] font-extrabold text-plum leading-snug">{ovLine}</p></div>
    </div>
    <p className="text-[11px] text-muted mt-2.5 leading-snug">{basis}</p>
    {c.irregular && <p className="text-[12px] text-plum mt-2.5 rounded-2xl px-3 py-2.5 leading-snug" style={{ background: TINT.sage }}>{(WHY[c.irregularWhy] || WHY.variable)()}</p>}
    <p className="text-[10px] text-muted mt-2.5 leading-snug">{tx("These are estimates from your own logs, not birth control or medical advice.")}</p>
  </Card></motion.div>
}
