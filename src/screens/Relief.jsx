import { useName } from '../cycle'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, SkipBack, SkipForward, Check, Flame, Thermometer, Droplet, Footprints, Moon, Wind, AlertCircle, Info } from 'lucide-react'
import { px, PX } from '../data'
import { Card, SectionHeader, Chip, Clock, Tag, LazyMount, TINT, stagger, rise } from '../components/ui'
import BreastExam from '../components/BreastExam'
import PeriodEd from '../components/PeriodEd'
import BodyLiteracy from '../components/BodyLiteracy'

import ReliefGuide, { GUIDES } from '../components/ReliefGuide'
const SYMPTOMS = Object.keys(GUIDES)
const FLAGS = [
  'Pain so strong that pain relief and warmth don’t help, or that keeps you from daily life',
  'Soaking a pad or tampon every 1–2 hours, or passing clots bigger than a coin',
  'Bleeding between periods, after sex, or after menopause',
  'Periods suddenly much heavier, longer or more painful than your usual',
  'Fever, dizziness or fainting alongside pain',
  'No period for 3 months or more (and you’re not pregnant), or cycles often shorter than 21 or longer than 35 days',
  'Pain that gets worse each cycle, or pain during sex or when you poo (possible endometriosis)',
  'Irregular periods together with acne or extra hair growth (possible PCOS)',
  'Sudden high fever, rash, vomiting or dizziness while using a tampon or cup: remove it and get urgent care (toxic shock)',
  'A new breast lump or change (see “Normal, or worth a chat?” above)',
]

export default function Relief() {
  const name = useName()
  const [sym, setSym] = useState('Cramps')
  return (<motion.div variants={stagger} initial="hidden" animate="show">
    <header><p className="text-xs text-muted">Care for you, {name}</p>
      <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">How are you feeling?</h1>
      <p className="text-sm text-muted">Tap what hurts. We’ll pick what helps right now.</p></header>
    <motion.div variants={rise} role="radiogroup" aria-label="How are you feeling" className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-3">
      {SYMPTOMS.map(k => <Chip key={k} active={sym === k} onClick={() => setSym(k)}>{k}</Chip>)}
    </motion.div>

    <SectionHeader title="Relief for you now" sub="Step by step. Swipe through, or start the 15-minute session." />
    <ReliefGuide key={sym} sym={sym} />

    <LazyMount minH={600}>
      <PeriodEd />
      <BreastExam />
      <BodyLiteracy />

      <div id="doctor" className="scroll-mt-4" /><SectionHeader title="When to see a doctor" sub="Gentle signs it’s worth a call. You know your body best." />
      <Card className="p-4">
        <ul className="space-y-2.5">{FLAGS.map(f => <li key={f} className="flex gap-3 text-[13px] text-plum leading-snug"><AlertCircle size={16} className="text-[#C2416B] shrink-0 mt-0.5" />{f}</li>)}</ul>
        <p className="text-[12px] text-muted mt-3 pt-3 border-t border-white">If pain is sudden and severe, or you feel very unwell, please seek urgent care.</p>
      </Card>

      <p className="flex gap-1.5 text-[11px] text-muted mt-4 px-1 leading-relaxed"><Info size={13} className="shrink-0 mt-0.5" />Softflow offers gentle education, not medical advice or diagnosis. Self-exams don’t replace clinical exams or screening. Please talk to your healthcare provider about what’s right for you.</p>
    </LazyMount>
  </motion.div>)
}
