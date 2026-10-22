import { tx } from '../i18n.js'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { SectionHeader, LazyMount, stagger, Segmented, Pane } from '../components/ui'
import { VinylPlayer, QuoteCard } from '../components/HavenMedia'
import { MoodCheck, Breathe, Affirmations, FocusSection, Habits } from '../components/HavenParts'
import GrowBooks from '../components/Books'
import { useName } from '../cycle'

export default function Haven() {
  const name = useName(); const [calm, setCalm] = useState('breathe')
  // deep link from a check-in: /?tab=haven&section=grow scrolls to the Grow shelf (mounted lazily, so nudge the page down first)
  useEffect(() => { const toGrow = () => { scrollTo({ top: document.body.scrollHeight }); setTimeout(() => document.getElementById('grow')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350) }
    if (new URLSearchParams(location.search).get('section') === 'grow') setTimeout(toGrow, 300)
    const h = e => e.detail?.tab === 'haven' && e.detail?.section === 'grow' && toGrow(); addEventListener('sf-section', h); return () => removeEventListener('sf-section', h) }, [])
  return (<motion.div variants={stagger} initial="hidden" animate="show">
    <header><p className="text-xs text-muted">{tx("Mind, focus and growth, {0}", [name])}</p><h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("Your Haven")}</h1>
      <p className="text-sm text-muted">{tx("A soft place to feel, breathe and grow, in rhythm with your cycle.")}</p></header>
    <div className="mt-4"><MoodCheck /></div>
    <SectionHeader title={tx("Calm")} sub={calm === 'affirm' ? tx("Kind words, said daily, become how you speak to yourself.") : calm === 'sounds' ? tx("Let a soundscape hold you for a while.") : tx("Settle your body in about a minute.")} />
    <Segmented label={tx("Calm")} group="calm" tabs={[['breathe', tx("Breathe")], ['sounds', tx("Sounds")], ['affirm', tx("Affirmations")]]} value={calm} onChange={setCalm} />
    <div className="mt-3"><Pane group="calm" k={calm}>{calm === 'breathe' ? <Breathe /> : calm === 'sounds' ? <VinylPlayer /> : <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start"><QuoteCard /><Affirmations /></div>}</Pane></div>
    <LazyMount minH={700}>
      <SectionHeader title={tx("Your day")} sub={tx("Tiny habits, a plan that fits your energy, and a focus timer.")} />
      <FocusSection />
      <GrowBooks />
    </LazyMount>
  </motion.div>)
}
