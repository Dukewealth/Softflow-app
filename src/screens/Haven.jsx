import { motion } from 'framer-motion'
import { SectionHeader, LazyMount, stagger } from '../components/ui'
import { VinylPlayer, QuoteCard } from '../components/HavenMedia'
import { MoodCheck, Breathe, Affirmations, EnergyPlan, FocusTimer, Habits } from '../components/HavenParts'
import GrowBooks from '../components/Books'
import { useName } from '../cycle'

export default function Haven() {
  const name = useName()
  return (<motion.div variants={stagger} initial="hidden" animate="show">
    <header><p className="text-xs text-muted">Mind, focus and growth, {name}</p><h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">Your Haven</h1>
      <p className="text-sm text-muted">A soft place to feel, breathe and grow, in rhythm with your cycle.</p></header>
    <div className="mt-4"><MoodCheck /></div>
    <SectionHeader title="Breathe" sub="Settle your body in about a minute." />
    <Breathe />
    <SectionHeader title="Soundscapes" />
    <VinylPlayer />
    <LazyMount minH={900}>
      <SectionHeader title="Affirmations" sub="Kind words, said daily, become how you speak to yourself." />
      <div className="flex flex-col gap-2.5"><QuoteCard /><Affirmations /></div>
      <SectionHeader title="Plan with your energy" sub="Work with your cycle, not against it." />
      <div className="flex flex-col gap-2.5"><EnergyPlan /><FocusTimer /></div>
      <GrowBooks />
      <div className="mt-3"><Habits /></div>
    </LazyMount>
  </motion.div>)
}
