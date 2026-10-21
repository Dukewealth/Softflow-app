import { tx } from '../i18n.js'
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Flame, Award, Target } from 'lucide-react'
import { LESSON_IMG } from '../data'
import { useCycle, useName, SIGNS } from '../cycle'
import { Card, SectionHeader, PhotoCard, PrimaryButton, OptionPill, Disclosure, IconMark, TINT, rise } from './ui'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v))
// local calendar day (not UTC) so late-evening logs count for the right day
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() - off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

const LESSONS = [
  { t: tx("What is ovulation?"), b: tx("Once a cycle, one of your ovaries releases a mature egg into the fallopian tube. It’s your body’s quiet monthly miracle — and it’s what makes your “inner summer.”"),
    q: tx("What happens at ovulation?"), o: [tx("An egg is released"), tx("Your period starts"), tx("Estrogen drops to zero")], a: 0, fb: tx("Yes! An ovary releases one mature egg.") },
  { t: tx("The egg’s short day"), b: tx("Once released, the egg lives only about 12–24 hours. That’s why timing matters so much — it’s a brief, precious window."),
    q: tx("How long does the egg live?"), o: [tx("About 12–24 hours"), tx("About a week"), tx("The whole cycle")], a: 0, fb: tx("Exactly — roughly a day.") },
  { t: tx("Why the window is ~6 days"), b: tx("Sperm can survive up to about 5 days in fertile cervical mucus. Add the egg’s day and your fertile window is about 6 days: the 5 days before ovulation plus ovulation day."),
    q: tx("Your fertile window is about…"), o: [tx("1 day"), tx("6 days"), tx("14 days")], a: 1, fb: tx("Right — about 5 days before, plus the day itself.") },
  { t: tx("Signs your body sends"), b: tx("Clear, stretchy “egg-white” mucus, a mild one-sided twinge, higher libido and a positive LH test can all hint that ovulation is near. Not everyone feels every sign — that’s normal."),
    q: tx("Which is a common sign ovulation is near?"), o: [tx("Egg-white cervical mucus"), tx("A fever over 38°C"), tx("Heavy bleeding")], a: 0, fb: tx("Yes — slippery, stretchy mucus helps sperm travel.") },
  { t: tx("Temperature & LH clues"), b: tx("LH surges about 24–36 hours before ovulation — that’s what ovulation tests catch. Your resting temperature rises slightly only after ovulation, so BBT confirms it happened rather than predicting it."),
    q: tx("When does your BBT rise?"), o: [tx("Before ovulation"), tx("After ovulation"), tx("During your period")], a: 1, fb: tx("Spot on — BBT confirms ovulation afterwards. LH tests give the heads-up.") },
]
const BADGES = [
  { k: 'l0', t: tx("Egg Explorer"), c: '#F4A6C0' }, { k: 'l1', t: tx("Timekeeper"), c: '#C4B5FD' }, { k: 'l2', t: tx("Window Wise"), c: '#86D8A8' },
  { k: 'l3', t: tx("Body Listener"), c: '#F4A6C0' }, { k: 'l4', t: tx("Clue Finder"), c: '#C4B5FD' }, { k: 'first', t: tx("First Log"), c: '#86D8A8' },
  { k: 'streak3', t: tx("3-Day Bloom"), c: '#F4A6C0' }, { k: 'predict', t: tx("Intuition"), c: '#8B5CF6' },
]
function Badge({ b, on }) {
  return <div className="flex flex-col items-center w-[68px] shrink-0">
    <motion.svg width="56" height="56" viewBox="0 0 56 56" animate={on ? { scale: [0.8, 1.08, 1] } : {}} className={on ? '' : 'grayscale opacity-30'}>
      {[0, 1, 2, 3, 4, 5].map(i => <ellipse key={i} cx="28" cy="14" rx="8" ry="12" fill={b.c} opacity=".85" transform={`rotate(${i * 60} 28 28)`} />)}
      <circle cx="28" cy="28" r="10" fill="#fff" /><circle cx="28" cy="28" r="6" fill={b.c} />
      {on && <path d="M24 28l3 3 5-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />}
    </motion.svg>
    <p className={`text-[10px] font-bold text-center leading-tight mt-1 ${on ? 'text-plum' : 'text-muted'}`}>{b.t}</p>
  </div>
}
// shared journey state, lifted into Rhythm so the tabs, sheets and badge pill stay in sync
export function useJourney(ov = 14) {
  const { signs: logs, toggleSign } = useCycle()
  const [badges, setBadges] = useState(() => load('sf-badges', []))
  const [quiz, setQuiz] = useState({}); const [toast, setToast] = useState('')
  const [guess, setGuess] = useState(12); const [revealed, setRevealed] = useState(false); const [openPredict, setOpenPredict] = useState(false)
  useEffect(() => save('sf-badges', badges), [badges])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t) }, [toast])
  const unlock = k => setBadges(b => { if (b.includes(k)) return b; setToast(tx("Badge unlocked: {0} 🌸", [BADGES.find(x => x.k === k).t])); return [...b, k] })
  const today = logs[dayKey()] || []
  const petals = useMemo(() => Object.values(logs).flat().reduce((a, k) => a + (SIGNS.find(s => s.k === k)?.pts || 0), 0) + badges.length * 5, [logs, badges])
  const streak = useMemo(() => { let n = 0; while ((logs[dayKey(n)] || []).length) n++; return n }, [logs])
  useEffect(() => { if (Object.values(logs).some(v => v.length)) unlock('first'); if (streak >= 3) unlock('streak3') }, [logs, streak])
  const toggle = k => toggleSign(k, dayKey())
  const answer = (i, o) => { if (quiz[i] != null) return; setQuiz(q => ({ ...q, [i]: o })); if (o === LESSONS[i].a) unlock(`l${i}`) }
  return { badges, quiz, toast, guess, setGuess, revealed, setRevealed, openPredict, setOpenPredict, unlock, today, petals, streak, toggle, answer, learned: LESSONS.filter((_, i) => badges.includes(`l${i}`)).length }
}
export const LESSON_COUNT = LESSONS.length, BADGE_COUNT = BADGES.length

// Journey tab: petals, fertile path, today's signs, the prediction game
export function JourneyPanel({ j, sel, ov = 14, len = 28 }) {
  const { today, petals, streak, toggle, guess, setGuess, revealed, setRevealed, openPredict, setOpenPredict, unlock } = j; const name = useName()
  const diff = Math.abs(guess - ov), W0 = Math.max(1, ov - 5), PATH = Array.from({ length: 7 }, (_, i) => W0 + i)
  return <section aria-label={tx("Ovulation journey")} data-shot="ovulation">
    <p className="text-[13px] text-muted mb-3 px-1">{tx("What is your body telling you today, {0}?", [name])}</p>
    <Card className="p-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl p-3" style={{ background: TINT.pink }}><p className="text-[15px] font-extrabold text-plum leading-none">🌸 {petals}</p><p className="text-[10px] text-muted mt-1">{tx("petals collected")}</p></div>
        <div className="rounded-2xl p-3" style={{ background: TINT.sand }}><p className="text-[15px] font-extrabold text-plum leading-none flex items-center gap-1"><Flame size={14} className="text-amethyst" />{streak}</p><p className="text-[10px] text-muted mt-1">{tx("day streak")}</p></div>
      </div>
      <p className="text-sm font-bold text-plum mt-4">{tx("Fertile window path")}</p><p className="text-[11px] text-muted mb-2">{tx("Days {0}–{1} of your cycle", [W0, W0 + 6])}</p>
      <div className="relative flex justify-between items-center px-1">
        <div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-lav" />
        <motion.div className="absolute left-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-amethyst" animate={{ width: `calc(${Math.max(0, Math.min(6, sel - W0)) / 6} * (100% - 2rem))` }} />
        {PATH.map(d => { const lit = d <= sel, now = d === sel
          return <motion.div key={d} animate={{ scale: now ? 1.12 : 1 }} className={`relative w-9 h-9 rounded-full grid place-items-center text-[11px] font-extrabold ${now ? 'bg-amethyst text-white shadow-md shadow-violet-300' : lit ? 'bg-white text-plum shadow-sm' : 'bg-lav text-muted'}`}>
            {d === ov && !now ? '🌼' : d}</motion.div> })}
      </div>
      <p className="text-[12px] text-muted mt-2">{sel < W0 ? tx("Your window opens in about {0} days.", [W0 - sel]) : sel <= W0 + 6 ? (sel === ov ? tx("Estimated ovulation day, your inner summer peak.") : tx("You’re walking through your fertile window.")) : tx("Your window has passed for this cycle. Rest and glow.")}</p>
      <p className="text-sm font-bold text-plum mt-4 mb-2">{tx("Tap what you notice today")}</p>
      <div className="flex flex-col gap-1.5">
        {SIGNS.map(s => { const on = today.includes(s.k)
          return <OptionPill key={s.k} on={on} onClick={() => toggle(s.k)} aria-pressed={on} className="!min-h-[50px] !gap-3">
            <span className={`w-7 h-7 rounded-full grid place-items-center shrink-0 ${on ? 'bg-white/25' : 'bg-white text-amethyst'}`}>{on ? <Check size={14} /> : <span className="text-[11px] font-bold">+{s.pts}</span>}</span>
            <span className="flex-1"><span className="block text-[13px] font-bold leading-tight">{s.t}</span><span className={`block text-[11px] font-normal ${on ? 'text-white' : 'text-muted'}`}>{s.d}</span></span>
            {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>🌸</motion.span>}
          </OptionPill> })}
      </div>
    </Card>
    <div className="flex flex-col gap-2.5 mt-3">
      <Disclosure title={tx("Predict your ovulation day")} sub={tx("A playful guess, then see the estimate")} icon={<IconMark tint={TINT.sage}><Target size={22} className="text-amethyst" /></IconMark>} open={openPredict} setOpen={setOpenPredict}>
        <div className="px-4 pb-4">
          <p className="text-[12px] text-muted">{tx("Your cycle is about {0} days. When do you think you ovulate?", [len])}</p>
          <div className="flex items-center gap-3 mt-2"><input type="range" min={Math.max(6, ov - 6)} max={ov + 6} value={guess} onChange={e => { setGuess(+e.target.value); setRevealed(false) }} className="flex-1 accent-[#8B5CF6] h-11" aria-label={tx("Your guess")} />
            <span className="w-16 text-center text-[16px] font-extrabold text-plum">{tx("Day {0}", [guess])}</span></div>
          <PrimaryButton onClick={() => { setRevealed(true); if (diff <= 1) unlock('predict') }} className="mt-1 w-full">{tx("Reveal")}</PrimaryButton>
          <AnimatePresence>{revealed && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-2xl p-3" style={{ background: TINT.lav }}>
            <p className="text-[13px] font-bold text-plum">{tx("{0} Estimate: Day {1}", [diff === 0 ? tx("Perfect intuition! 🌼") : diff <= 1 ? tx("So close, beautiful intuition!") : tx("Lovely guess!"), ov])}</p>
            <p className="text-[12px] text-muted mt-1">{tx("Ovulation usually happens about 14 days before your next period (cycle length − 14). In real life it can shift by a few days each cycle, and your logged signs help you see your own pattern.")}</p>
          </motion.div>}</AnimatePresence>
        </div>
      </Disclosure>
    </div>
    <p className="text-[11px] text-muted mt-3 px-1 leading-relaxed">{tx("Learning your signs is about body literacy and love. It isn’t contraception or medical advice. Talk with your doctor about family planning.")}</p>
  </section>
}

// Academy: the five lesson cards, as the same swipeable PhotoCards, inside a sheet
export function AcademyCards({ j }) {
  const { quiz, answer } = j
  return <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-5 -mx-5 px-5 pt-1 pb-2 tab:grid tab:grid-cols-2 tab:overflow-visible tab:mx-0 tab:px-0 tab:[&>*]:w-auto" data-shot="academy">
      {LESSONS.map((l, i) => { const ans = quiz[i], right = ans === l.a
        return <PhotoCard key={l.t} img={LESSON_IMG[i]} alt={tx("Smiling woman")} tint={[TINT.lav, TINT.pink, TINT.sage, TINT.sand, TINT.lav][i]} tag={tx("Lesson {0}", [i + 1])} meta={tx("1 min")} title={l.t}>
          <p className="text-[12px] text-plum/75 mt-1 leading-snug">{l.b}</p>
          <p className="text-[12px] font-bold text-plum mt-3">{l.q}</p>
          <div className="flex flex-col gap-1.5 mt-1.5">{l.o.map((o, k) => { const picked = ans === k, correct = ans != null && k === l.a
            return <OptionPill key={o} onClick={() => answer(i, k)} disabled={ans != null} tone={correct ? 'right' : picked ? 'wrong' : null} className={ans == null ? '!bg-white/80' : correct || picked ? '' : '!bg-white/50 opacity-70'}>
              {correct && <Check size={14} className="text-amethyst" />}{o}</OptionPill> })}</div>
          <AnimatePresence>{ans != null && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[12px] mt-2 font-semibold text-plum">{right ? tx("💜 {0} Badge earned!", [l.fb]) : tx("Almost, love. The answer is “{0}”. {1}", [l.o[l.a], l.fb])}</motion.p>}</AnimatePresence>
        </PhotoCard> })}
  </div>
}
export const BadgeGrid = ({ j }) => <div className="grid grid-cols-4 gap-y-3 justify-items-center py-2">{BADGES.map(b => <Badge key={b.k} b={b} on={j.badges.includes(b.k)} />)}</div>
export const JourneyToast = ({ j: { toast } }) => <>
    <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-28 left-4 right-4 max-w-[398px] mx-auto glass !bg-white/95 text-plum font-bold text-xs rounded-full px-4 py-3 z-50 text-center">{toast}</motion.div>}</AnimatePresence>
</>
