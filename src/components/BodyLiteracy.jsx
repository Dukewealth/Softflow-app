import { factLine } from '../voiceText.js'
import { tx } from '../i18n.js'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { SectionHeader, rise, ListenButton } from './ui'
import { IMG } from '../data.js'
export const FACTS = [
  { t: tx("Every breast shape is normal"), tint: '#E9E3F7', c: '#8B5CF6', b: tx("Breasts come in many natural shapes — round, teardrop, wide-set, close-set, east-west, bell or slender. Nipples and areolas vary widely in size and colour too. Shape is shaped by genetics, age, weight and hormones, not by health.") },
  { t: tx("Asymmetry is the norm"), tint: '#E2F5EA', c: '#16A34A', b: tx("Research suggests well over 99% of people have breasts that differ slightly in size or shape — often the left is a little larger. A long-standing difference is normal; a new, sudden change in one breast is worth mentioning to a doctor.") },
  { t: tx("Your cycle changes your breasts"), tint: '#FBE4EE', c: '#C2416B', b: tx("Rising estrogen and progesterone in the luteal phase can make breasts feel fuller, tender or lumpier in the days before a period. This usually eases once bleeding starts — which is why self-exams are best done a few days after your period.") },
]
export default function BodyLiteracy() {
  return <>
    <SectionHeader title={tx("Body literacy")} sub={tx("What’s normal for breasts, so changes are easier to notice.")} />
    <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 pt-1 pb-2 tab:grid tab:grid-cols-2 wide:grid-cols-3 tab:overflow-visible tab:mx-0 tab:px-0 tab:[&>*]:w-auto" role="list" aria-label={tx("Body literacy facts")}>
      {FACTS.map((f, i) => <motion.div variants={rise} role="listitem" key={f.t} className="snap-start shrink-0 w-[min(78vw,300px)] rounded-[28px] border border-white/60 shadow-sm p-4" style={{ background: f.tint }}>
        <div className="flex items-center gap-3"><span className="bg-white/70 rounded-2xl"><FactMark k={i} tint="transparent" c={f.c} /></span><h3 className="font-extrabold text-plum text-[16px] leading-tight">{f.t}</h3></div>
        {i === 0 && <img src={IMG.breastShapes} alt={tx("Illustration of different natural breast shapes")} width="700" height="829" loading="lazy" decoding="async" className="mt-3 w-full h-[160px] tab:h-[200px] object-contain rounded-2xl bg-white/60" />}
        <p className="text-[12px] text-plum/75 leading-relaxed mt-3">{f.b}</p><ListenButton text={factLine(f)} className="mt-2" /></motion.div>)}
    </div>
    <p className="flex items-center gap-1.5 text-[11px] text-muted mt-2 px-1"><BookOpen size={12} className="shrink-0" />{tx("Gentle education inspired by trusted health sources. Not medical advice.")}</p>
  </>
}

function FactMark({ k, tint, c }) {
  return <span className="w-12 h-12 rounded-2xl grid place-items-center shrink-0" style={{ background: tint }}><svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
    {k === 0 && <><path d="M4 12c0 6 3 10 6 10s5-3 5-6" /><path d="M26 12c0 5-2 10-5.5 10S15 19 15 16" /></>}
    {k === 1 && <><circle cx="10" cy="16" r="6" /><circle cx="21" cy="16" r="5" /></>}
    {k === 2 && <><circle cx="15" cy="15" r="10" strokeDasharray="4 3" /><circle cx="15" cy="5" r="2.5" fill={c} /></>}
  </svg></span>
}
