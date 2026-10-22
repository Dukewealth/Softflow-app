import { tx } from '../i18n.js'
import { useName } from '../cycle'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, SkipBack, SkipForward, Check, Flame, Thermometer, Droplet, Footprints, Moon, Wind, AlertCircle, Info } from 'lucide-react'
import { px, PX } from '../data'
import { Card, SectionHeader, Chip, Clock, Tag, LazyMount, TINT, stagger, rise, Segmented, Pane, EntryCard } from '../components/ui'
import SoftSheet from '../components/SoftSheet'
import BreastExam from '../components/BreastExam'
import { track } from '../analytics'
import PeriodEd from '../components/PeriodEd'
import BodyLiteracy from '../components/BodyLiteracy'

import ReliefGuide, { GUIDES } from '../components/ReliefGuide'
const SYMPTOMS = Object.keys(GUIDES)
const FLAGS = [
  tx("Pain so strong that pain relief and warmth don’t help, or that keeps you from daily life"),
  tx("Soaking a pad or tampon every 1–2 hours, or passing clots bigger than a coin"),
  tx("Bleeding between periods, after sex, or after menopause"),
  tx("Periods suddenly much heavier, longer or more painful than your usual"),
  tx("Fever, dizziness or fainting alongside pain"),
  tx("No period for 3 months or more (and you’re not pregnant), or cycles often shorter than 21 or longer than 35 days"),
  tx("Pain that gets worse each cycle, or pain during sex or when you poo (possible endometriosis)"),
  tx("Irregular periods together with acne or extra hair growth (possible PCOS)"),
  tx("Sudden high fever, rash, vomiting or dizziness while using a tampon or cup: remove it and get urgent care (toxic shock)"),
  tx("A new breast lump or change (see “Normal, or worth a chat?” above)"),
]

export default function Relief() {
  const name = useName()
  const [sym, setSym] = useState('Cramps'); const [view, setView] = useState(() => { const v = new URLSearchParams(location.search).get('view'); return ['relief', 'learn', 'breast'].includes(v) ? v : 'relief' })
  useEffect(() => { const h = e => { const v = e.detail?.view; if (e.detail?.tab === 'relief' && ['relief', 'learn', 'breast'].includes(v)) setView(v) }; addEventListener('sf-section', h); return () => removeEventListener('sf-section', h) }, []); useEffect(() => { if (view !== 'relief') track('feature_used', { feature: view === 'breast' ? 'breast_check_opened' : 'lessons_opened' }) }, [view]); const [doc, setDoc] = useState(false)
  useEffect(() => { const h = () => setDoc(true); addEventListener('sf-doctor', h); return () => removeEventListener('sf-doctor', h) }, [])
  return (<motion.div variants={stagger} initial="hidden" animate="show">
    <header><p className="text-xs text-muted">{tx("Care for you, {0}", [name])}</p>
      <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("Your care")}</h1>
      <p className="text-sm text-muted">{tx("Relief when you need it, and kind lessons when you’re curious.")}</p></header>
    <Segmented label={tx("Care sections")} group="care" tabs={[['relief', tx("Relief")], ['learn', tx("Learn")], ['breast', tx("Breast check")]]} value={view} onChange={setView} className="mt-3" />
    <div className="mt-1"><Pane group="care" k={view}>
      {view === 'relief' && <>
        <SectionHeader title={tx("How are you feeling?")} sub={tx("Tap what hurts. We’ll pick what helps right now.")} />
        <div role="radiogroup" aria-label={tx("How are you feeling")} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-3">
          {SYMPTOMS.map(k => <Chip key={k} group="sym" active={sym === k} onClick={() => setSym(k)} role="radio" aria-checked={sym === k}>{tx(k)}</Chip>)}
        </div>
        <ReliefGuide key={sym} sym={sym} />
      </>}
      {view === 'learn' && <PeriodEd />}
      {view === 'breast' && <><BreastExam /><BodyLiteracy /></>}
    </Pane></div>

    <SectionHeader title={tx("When to see a doctor")} />
    <EntryCard tint={TINT.pink} icon={<AlertCircle size={22} className="text-[#C2416B]" />} title={tx("Gentle signs it’s worth a call")} sub={tx("{0} signs, from very heavy bleeding to a new breast change", [FLAGS.length])} onClick={() => setDoc(true)} />

    <p className="flex gap-1.5 text-[11px] text-muted mt-4 px-1 leading-relaxed"><Info size={13} className="shrink-0 mt-0.5" />{tx("Softflow offers gentle education, not medical advice or diagnosis. Self-exams don’t replace clinical exams or screening. Please talk to your healthcare provider about what’s right for you.")}</p>

    <SoftSheet open={doc} onClose={() => setDoc(false)} title={tx("When to see a doctor")} sub={tx("Gentle signs it’s worth a call. You know your body best.")} done={tx("Thank you")}>
      <Card className="p-4">
        <ul className="space-y-2.5">{FLAGS.map(f => <li key={f} className="flex gap-3 text-[13px] text-plum leading-snug"><AlertCircle size={16} className="text-[#C2416B] shrink-0 mt-0.5" />{f}</li>)}</ul>
        <p className="text-[12px] text-muted mt-3 pt-3 border-t border-white">{tx("If pain is sudden and severe, or you feel very unwell, please seek urgent care.")}</p>
      </Card>
    </SoftSheet>
  </motion.div>)
}
