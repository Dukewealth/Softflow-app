import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { SectionHeader, Disclosure } from './ui'
const FACTS = [
  { t: 'Every breast shape is normal', tint: '#E9E3F7', c: '#8B5CF6', b: 'Breasts come in many natural shapes — round, teardrop, wide-set, close-set, east-west, bell or slender. Nipples and areolas vary widely in size and colour too. Shape is shaped by genetics, age, weight and hormones, not by health.' },
  { t: 'Asymmetry is the norm', tint: '#E2F5EA', c: '#16A34A', b: 'Research suggests well over 99% of people have breasts that differ slightly in size or shape — often the left is a little larger. A long-standing difference is normal; a new, sudden change in one breast is worth mentioning to a doctor.' },
  { t: 'Your cycle changes your breasts', tint: '#FBE4EE', c: '#C2416B', b: 'Rising estrogen and progesterone in the luteal phase can make breasts feel fuller, tender or lumpier in the days before a period. This usually eases once bleeding starts — which is why self-exams are best done a few days after your period.' },
]
export default function BodyLiteracy() {
  const [open, setOpen] = useState(0)
  return <>
    <SectionHeader title="Body literacy" sub="What’s normal for breasts, so changes are easier to notice." />
    <div className="flex flex-col gap-2.5">{FACTS.map((f, i) => <Disclosure key={f.t} title={f.t} icon={<FactMark k={i} tint={f.tint} c={f.c} />} open={open === i} setOpen={o => setOpen(o ? i : -1)}>
      <p className="px-4 pb-4 text-[13px] text-muted leading-relaxed">{f.b}</p></Disclosure>)}</div>
    <p className="flex items-center gap-1.5 text-[11px] text-muted mt-2 px-1"><BookOpen size={12} className="shrink-0" />Gentle education inspired by trusted health sources. Not medical advice.</p>
  </>
}

function FactMark({ k, tint, c }) {
  return <span className="w-12 h-12 rounded-2xl grid place-items-center shrink-0" style={{ background: tint }}><svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
    {k === 0 && <><path d="M4 12c0 6 3 10 6 10s5-3 5-6" /><path d="M26 12c0 5-2 10-5.5 10S15 19 15 16" /></>}
    {k === 1 && <><circle cx="10" cy="16" r="6" /><circle cx="21" cy="16" r="5" /></>}
    {k === 2 && <><circle cx="15" cy="15" r="10" strokeDasharray="4 3" /><circle cx="15" cy="5" r="2.5" fill={c} /></>}
  </svg></span>
}
