import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Play, Pause, RotateCcw, Plus, X, Check, Flame, BookOpen, ArrowUpRight, Wind, Leaf, Sun, Moon, Snowflake } from 'lucide-react'
import { Card, SectionHeader, PhotoCard, PrimaryButton, IconMark, Tag, TINT, stagger } from './ui'
import { useCycle, keyOf, addDays } from '../cycle'
import { px, PX } from '../data'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
// small local store; components using the same key stay in sync
function useStore(k, d) { const [v, setV] = useState(() => load(k, d))
  useEffect(() => { const j = JSON.stringify(v); if (localStorage.getItem(k) !== j) { localStorage.setItem(k, j); dispatchEvent(new CustomEvent('sf-store', { detail: k })) } }, [k, v])
  useEffect(() => { const h = e => e.detail === k && setV(load(k, d)); addEventListener('sf-store', h); return () => removeEventListener('sf-store', h) }, [k])
  return [v, setV] }
const today = () => keyOf()
const last7 = () => Array.from({ length: 7 }, (_, i) => keyOf(addDays(new Date(), i - 6)))
const SEASON = [
  { n: 'Inner winter', icon: Snowflake, energy: 'Low', tint: TINT.pink, line: 'Your energy turns inward. Rest is productive now.', good: ['Reflect and review', 'Plan gently', 'Admin you can do cosy'], easy: 'Big launches and late nights' },
  { n: 'Inner spring', icon: Leaf, energy: 'Rising', tint: TINT.sage, line: 'Fresh energy and curiosity are returning.', good: ['Start something new', 'Learn a skill', 'Brainstorm'], easy: 'Overcommitting too early' },
  { n: 'Inner summer', icon: Sun, energy: 'High', tint: TINT.sand, line: 'You’re at your most social and expressive.', good: ['Big conversations', 'Present and pitch', 'Collaborate'], easy: 'Forgetting to rest' },
  { n: 'Inner autumn', icon: Moon, energy: 'Winding down', tint: TINT.lav, line: 'Focus sharpens on detail. Finish, tidy, protect your peace.', good: ['Finish and polish', 'Detail work', 'Declutter'], easy: 'Saying yes to everything' },
]
export const useSeason = () => { const { c } = useCycle(); return { ...SEASON[c.phase], phase: c.phase } }

/* ── Mood check-in ── */
const MOODS = [['Calm', '😌'], ['Bright', '😊'], ['Tired', '😴'], ['Anxious', '😟'], ['Low', '😔'], ['Irritable', '😤']]
const TIPS = {
  Calm: ['Notice what helped today and keep it close.', 'A good moment to plan something kind for future you.'],
  Bright: ['Share the glow: message someone you love.', 'Use this energy for one thing that matters to you.'],
  Tired: ['A 20-minute rest or an early night is real self-care.', 'Water, daylight and an iron-rich snack can help.'],
  Anxious: ['Try 5 slow breaths below: longer out-breaths calm your body.', 'Name 5 things you can see. Ground yourself here.'],
  Low: ['Be extra gentle. Small steps count today.', 'Reach out to someone you trust. You don’t have to carry it alone.'],
  Irritable: ['Give yourself space before big replies.', 'Move it out: a brisk walk or a shake-out song.'],
}
const PHASE_NOTE = ['Low moods around your period are common as hormones dip.', 'Rising estrogen often lifts mood now.', 'Many feel confident and social at ovulation.', 'Premenstrual days can bring big feelings. They will pass.']
export function MoodCheck() {
  const s = useSeason(); const [log, setLog] = useStore('sf-mood', {}); const m = log[today()]
  const days = last7()
  return <Card className="p-4" style={{ background: s.tint + 'B3' }}>
    <div className="flex items-center gap-2"><Tag>{s.n}</Tag><span className="text-[11px] text-muted">{PHASE_NOTE[s.phase]}</span></div>
    <p className="font-extrabold text-plum text-[17px] mt-3">How’s your mind today?</p>
    <div className="grid grid-cols-3 gap-2 mt-3" role="group" aria-label="Your mood">{MOODS.map(([k, e]) => <motion.button key={k} whileTap={{ scale: .95 }} aria-pressed={m === k} onClick={() => setLog(l => ({ ...l, [today()]: k }))}
      className={`min-h-[52px] rounded-2xl text-[13px] font-bold flex items-center justify-center gap-1.5 ${m === k ? 'bg-amethyst text-white shadow-md shadow-violet-300' : 'bg-white/80 text-plum border border-white'}`}><span aria-hidden>{e}</span>{k}</motion.button>)}</div>
    <AnimatePresence mode="wait">{m && <motion.div key={m} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 rounded-2xl bg-white/80 p-3">
      <p className="text-[12px] font-bold text-plum">For you, right now</p>
      <ul className="mt-1 space-y-1">{TIPS[m].map(t => <li key={t} className="flex gap-2 text-[13px] text-plum leading-snug"><span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-amethyst shrink-0" />{t}</li>)}</ul></motion.div>}</AnimatePresence>
    <div className="flex items-center gap-1.5 mt-3"><span className="text-[11px] text-muted mr-1">This week</span>{days.map(d => <span key={d} role="img" className="w-7 h-7 rounded-full bg-white/70 grid place-items-center text-[13px]" aria-label={`${d}: ${log[d] || 'no check-in'}`}>{log[d] ? MOODS.find(x => x[0] === log[d])?.[1] : ''}</span>)}</div>
  </Card>
}

/* ── Guided breathing ── */
const PATTERNS = { calm: { n: 'Calm', steps: [['Breathe in', 4], ['Breathe out', 6]] }, box: { n: 'Box', steps: [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]] } }
export function Breathe() {
  const [pat, setPat] = useState('calm'); const [run, setRun] = useState(false); const [si, setSi] = useState(0); const [rounds, setRounds] = useState(0); const reduce = useReducedMotion()
  const steps = PATTERNS[pat].steps, [label, secs] = steps[si]
  useEffect(() => { if (!run) return; const t = setTimeout(() => { const n = (si + 1) % steps.length; if (n === 0) setRounds(r => r + 1); setSi(n) }, secs * 1000); return () => clearTimeout(t) }, [run, si, pat])
  useEffect(() => { if (rounds >= 6) { setRun(false); setRounds(0); setSi(0) } }, [rounds])
  const scale = !run ? .7 : label === 'Breathe in' ? 1 : label === 'Breathe out' ? .62 : (steps[(si + steps.length - 1) % steps.length][0] === 'Breathe in' ? 1 : .62)
  return <PhotoCard w="w-full" img={px(PX.hBreath, 700)} alt="Woman breathing peacefully outdoors with her eyes closed" tint={TINT.sage} tag="1 minute" title="Breathe with me" meta={`${steps.reduce((a, s) => a + s[1], 0) * 6}s`}>
    <p className="text-[12px] text-muted mt-1">Longer out-breaths tell your nervous system it’s safe. Six rounds.</p>
    <div className="flex gap-2 mt-3" role="group" aria-label="Breathing pattern">{Object.entries(PATTERNS).map(([k, p]) => <button key={k} aria-pressed={pat === k} onClick={() => { setPat(k); setSi(0); setRun(false); setRounds(0) }} className={`min-h-[44px] px-4 rounded-full text-xs font-bold ${pat === k ? 'bg-amethyst text-white' : 'bg-white/80 text-plum border border-white'}`}>{p.n} · {p.steps.map(s => s[1]).join('-')}</button>)}</div>
    <div className="relative h-[170px] grid place-items-center mt-2" aria-live="polite">
      <motion.div className="absolute w-[150px] h-[150px] rounded-full bg-white/60" animate={{ scale: reduce ? 1 : scale + .12 }} transition={{ duration: run ? secs : .4, ease: 'easeInOut' }} />
      <motion.div className="absolute w-[150px] h-[150px] rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%,#B7EACB,#86D8A8)' }} animate={{ scale: reduce ? 1 : scale }} transition={{ duration: run ? secs : .4, ease: 'easeInOut' }} />
      <div className="relative text-center"><p className="font-extrabold text-plum text-[17px]">{run ? label : 'Ready when you are'}</p>{run && <p className="text-[11px] text-plum">{secs}s · round {rounds + 1} of 6</p>}</div>
    </div>
    <PrimaryButton onClick={() => { setRun(r => !r); if (run) { setSi(0); setRounds(0) } }} className="w-full flex items-center justify-center gap-2">{run ? <><Pause size={16} />Stop</> : <><Wind size={16} />Start breathing</>}</PrimaryButton>
  </PhotoCard>
}

/* ── Affirmations ── */
const SUGGEST = ['I am allowed to rest.', 'My body is wise and I listen to it.', 'I am doing enough.', 'I grow at my own pace.', 'I deserve gentleness, especially from me.', 'My feelings are valid and they will pass.']
const streakOf = days => { const set = new Set(days); let n = 0, d = new Date(); if (!set.has(keyOf(d))) d = addDays(d, -1); while (set.has(keyOf(d))) { n++; d = addDays(d, -1) } return n }
export function Affirmations() {
  const [st, setSt] = useStore('sf-affirm', { mine: [], days: [] }); const [txt, setTxt] = useState(''); const [write, setWrite] = useState(false); const [more, setMore] = useState(false)
  const pool = st.mine.length ? st.mine : SUGGEST, todayA = pool[(new Date().getDate()) % pool.length]
  const said = st.days.includes(today()), streak = streakOf(st.days)
  const add = t => { t = t.trim().slice(0, 120); if (t && !st.mine.includes(t)) setSt(s => ({ ...s, mine: [t, ...s.mine] })); setTxt('') }
  return <Card className="p-4">
    <div className="flex items-center justify-between"><p className="text-[11px] font-bold text-muted uppercase tracking-wider">Today’s affirmation</p>
      <span className="flex items-center gap-1 text-[12px] font-bold text-plum"><Flame size={14} className="text-[#C2416B]" />{streak} day{streak === 1 ? '' : 's'}</span></div>
    <p className="font-serif italic text-[20px] text-plum leading-snug mt-2">“{todayA}”</p>
    <motion.button whileTap={{ scale: .97 }} onClick={() => setSt(s => ({ ...s, days: said ? s.days.filter(d => d !== today()) : [...s.days, today()] }))} aria-pressed={said}
      className={`mt-3 w-full h-12 rounded-full font-bold text-sm ${said ? 'bg-[#D7F2E1] text-plum' : 'bg-amethyst text-white shadow-md shadow-violet-300'}`}>{said ? 'Said it today 💜' : 'I said it to myself'}</motion.button>
    <button onClick={() => setWrite(!write)} aria-expanded={write} aria-controls="aff-write" className="mt-3 w-full min-h-[44px] flex items-center justify-between text-sm font-bold text-plum">Write your own{st.mine.length ? ` · ${st.mine.length} saved` : ''}
      <motion.span animate={{ rotate: write ? 180 : 0 }} className="w-9 h-9 rounded-full bg-white/70 grid place-items-center text-muted"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="m6 9 6 6 6-6"/></svg></motion.span></button>
    <AnimatePresence initial={false}>{write && <motion.div id="aff-write" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
    <form onSubmit={e => { e.preventDefault(); add(txt) }} className="flex gap-2 mt-2"><label className="flex-1"><span className="sr-only">New affirmation</span>
      <input value={txt} onChange={e => setTxt(e.target.value)} maxLength={120} placeholder="I am…" className="w-full h-12 px-4 rounded-2xl bg-white/90 border border-white text-plum text-sm outline-none focus:ring-2 focus:ring-amethyst" /></label>
      <button type="submit" aria-label="Save affirmation" className="w-12 h-12 rounded-full bg-amethyst text-white grid place-items-center shrink-0"><Plus size={18} /></button></form>
    {(() => { const sug = SUGGEST.filter(x => !st.mine.includes(x)).slice(0, 4), shown = more ? sug : sug.slice(0, 2)
      return <div className="flex flex-wrap gap-1.5 mt-2">{shown.map(x => <button key={x} onClick={() => add(x)} className="min-h-[36px] px-3 rounded-full bg-lav text-plum text-[12px] font-semibold">+ {x}</button>)}
        {sug.length > 2 && <button onClick={() => setMore(!more)} aria-expanded={more} className="min-h-[36px] px-3 rounded-full glass text-muted text-[12px] font-semibold">{more ? 'Fewer' : `+${sug.length - 2} more`}</button>}</div> })()}
    {st.mine.length > 0 && <ul className="mt-3 space-y-1.5">{st.mine.map(x => <li key={x} className="flex items-center gap-2 rounded-2xl bg-white/70 pl-3 pr-1 min-h-[44px]"><span className="flex-1 text-[13px] text-plum">{x}</span>
      <button onClick={() => setSt(s => ({ ...s, mine: s.mine.filter(y => y !== x) }))} aria-label={`Remove “${x}”`} className="w-10 h-10 rounded-full grid place-items-center text-muted"><X size={16} /></button></li>)}</ul>}
    </motion.div>}</AnimatePresence>
  </Card>
}

/* ── Energy planning + focus timer ── */
const ENERGY = [['Low', '#D7F2E1'], ['Medium', '#FDF1DC'], ['High', '#F5CFF0']]
const FITS = [['Low', 'Medium'], ['Medium', 'High'], ['High', 'Medium'], ['Medium', 'Low']]
export function EnergyPlan() {
  const s = useSeason(); const I = s.icon; const [tasks, setTasks] = useStore('sf-plan', []); const [txt, setTxt] = useState(''); const [lvl, setLvl] = useState(FITS[s.phase][0])
  const add = () => { const t = txt.trim().slice(0, 80); if (!t) return; setTasks(x => [...x, { id: Date.now().toString(36), t, e: lvl, done: false }]); setTxt('') }
  const fits = FITS[s.phase]
  return <Card className="overflow-hidden">
    <div className="relative h-[130px]"><img src={px(PX.hFocus, 700)} alt="Smiling woman working at her laptop at home" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[50%_30%]" />
      <span className="absolute left-3 top-3"><Tag>{s.n} · {s.energy} energy</Tag></span></div>
    <div className="p-4" style={{ background: s.tint + '99' }}>
      <div className="flex gap-3"><IconMark tint="#FFFFFF"><I size={22} className="text-amethyst" /></IconMark><div><p className="font-bold text-plum text-sm">{s.line}</p>
        <p className="text-[12px] text-muted mt-0.5">Great for: {s.good.join(' · ')}. Go easy on: {s.easy.toLowerCase()}.</p></div></div>
      <p className="text-sm font-bold text-plum mt-4">Today’s plan</p>
      <form onSubmit={e => { e.preventDefault(); add() }} className="flex gap-2 mt-2"><label className="flex-1"><span className="sr-only">New task</span>
        <input value={txt} onChange={e => setTxt(e.target.value)} placeholder="Add a task" maxLength={80} className="w-full h-12 px-4 rounded-2xl bg-white/90 border border-white text-plum text-sm outline-none focus:ring-2 focus:ring-amethyst" /></label>
        <button type="submit" aria-label="Add task" className="w-12 h-12 rounded-full bg-amethyst text-white grid place-items-center shrink-0"><Plus size={18} /></button></form>
      <div className="flex gap-1.5 mt-2" role="group" aria-label="Energy this task needs">{ENERGY.map(([e, c]) => <button key={e} aria-pressed={lvl === e} onClick={() => setLvl(e)} className={`min-h-[40px] px-3 rounded-full text-[12px] font-bold border ${lvl === e ? 'border-plum text-plum' : 'border-transparent text-plum'}`} style={{ background: c }}>{e}{fits.includes(e) ? ' ✓' : ''}</button>)}</div>
      <p className="text-[11px] text-muted mt-1">✓ suits your energy today</p>
      <ul className="mt-2 space-y-1.5">{[...tasks].sort((a, b) => (fits.includes(b.e) - fits.includes(a.e)) || (a.done - b.done)).map(t => <li key={t.id} className="flex items-center gap-2 rounded-2xl bg-white/80 pl-1 pr-1 min-h-[48px]">
        <button onClick={() => setTasks(x => x.map(y => y.id === t.id ? { ...y, done: !y.done } : y))} aria-pressed={t.done} aria-label={`${t.done ? 'Undo' : 'Done'}: ${t.t}`} className={`w-10 h-10 rounded-full grid place-items-center ${t.done ? 'bg-amethyst text-white' : 'border-2 border-plum/30 text-transparent'}`}><Check size={16} /></button>
        <span className={`flex-1 text-[13px] ${t.done ? 'line-through text-muted' : 'text-plum'}`}>{t.t}</span><span className="text-[10px] font-bold text-plum px-2 py-0.5 rounded-full" style={{ background: ENERGY.find(x => x[0] === t.e)[1] }}>{t.e}</span>
        <button onClick={() => setTasks(x => x.filter(y => y.id !== t.id))} aria-label={`Remove ${t.t}`} className="w-10 h-10 rounded-full grid place-items-center text-muted"><X size={15} /></button></li>)}</ul>
      {!tasks.length && <p className="text-[12px] text-muted mt-2">Nothing yet. Three small things is a lovely day.</p>}
    </div>
  </Card>
}
export function FocusTimer() {
  const [len, setLen] = useState(25); const [left, setLeft] = useState(25 * 60); const [run, setRun] = useState(false); const [done, setDone] = useStore('sf-focus', {})
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft(l => { if (l <= 1) { setRun(false); setDone(d => ({ ...d, [today()]: (d[today()] || 0) + 1 })); try { navigator.vibrate?.(200) } catch {} return 0 } return l - 1 }), 1000); return () => clearInterval(t) }, [run])
  useEffect(() => { const h = () => document.hidden && setRun(false); document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h) }, [])
  const R = 44, C = 2 * Math.PI * R, pct = 1 - left / (len * 60)
  return <Card className="p-4 flex items-center gap-4">
    <div className="relative w-[104px] h-[104px] shrink-0"><svg viewBox="0 0 104 104" className="w-full h-full -rotate-90"><circle cx="52" cy="52" r={R} stroke="#E9E3F7" strokeWidth="8" fill="none" />
      <circle cx="52" cy="52" r={R} stroke="#6633D1" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
      <p className="absolute inset-0 grid place-items-center font-extrabold text-plum text-[20px] tabular-nums" aria-live="off">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</p></div>
    <div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">Focus timer</p><p className="text-[11px] text-muted">{done[today()] || 0} session{done[today()] === 1 ? '' : 's'} today. Shorter is fine on low days.</p>
      <div className="flex gap-1.5 mt-2" role="group" aria-label="Session length">{[15, 25, 45].map(m => <button key={m} aria-pressed={len === m} onClick={() => { setLen(m); setLeft(m * 60); setRun(false) }} className={`min-h-[40px] px-3 rounded-full text-[12px] font-bold ${len === m ? 'bg-amethyst text-white' : 'bg-lav text-plum'}`}>{m}m</button>)}</div>
      <div className="flex gap-2 mt-2"><motion.button whileTap={{ scale: .95 }} onClick={() => { if (!left) setLeft(len * 60); setRun(r => !r) }} className="flex-1 h-11 rounded-full bg-amethyst text-white font-bold text-sm flex items-center justify-center gap-1.5">{run ? <><Pause size={15} />Pause</> : <><Play size={15} />{left < len * 60 && left > 0 ? 'Resume' : 'Start'}</>}</motion.button>
        <button onClick={() => { setRun(false); setLeft(len * 60) }} aria-label="Reset timer" className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center"><RotateCcw size={16} /></button></div></div>
  </Card>
}

/* ── Growth: habits (books live in Books.jsx) ── */
const HABITS = [['water', '💧 Water'], ['walk', '🚶‍♀️ 10-min walk'], ['read', '📖 Read 10 pages'], ['grat', '🙏 Gratitude'], ['screen', '📵 Screen-free hour'], ['stretch', '🤸‍♀️ Stretch'], ['call', '📞 Call someone'], ['sleep', '🌙 Early night']]
export function Habits() {
  const [log, setLog] = useStore('sf-habits', {}); const t = log[today()] || []; const days = last7(); const [all, setAll] = useState(false)
  const toggle = k => setLog(l => { const c = l[today()] || []; return { ...l, [today()]: c.includes(k) ? c.filter(x => x !== k) : [...c, k] } })
  const week = days.filter(d => (log[d] || []).length).length
  return <Card className="overflow-hidden">
    <div className="relative h-[120px]"><img src={px(PX.hGrow, 700)} alt="Smiling woman at her desk at home" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[50%_35%]" /><span className="absolute left-3 top-3"><Tag>{t.length} of {HABITS.length} today</Tag></span></div>
    <div className="p-4">
      <p className="font-bold text-plum text-sm">Small habits, big you</p><p className="text-[12px] text-muted">Who you become is built from tiny daily choices. Tap what you did today.</p>
      <div id="habit-list" className="flex flex-wrap gap-2 mt-3">{HABITS.filter(([k], i) => all || i < 4 || t.includes(k)).map(([k, l]) => { const on = t.includes(k); return <motion.button key={k} whileTap={{ scale: .95 }} aria-pressed={on} onClick={() => toggle(k)}
        className={`min-h-[44px] px-3.5 rounded-2xl text-[12px] font-bold flex items-center gap-1.5 ${on ? 'bg-amethyst text-white shadow-md shadow-violet-300' : 'bg-lav text-plum'}`}>{on && <Check size={14} />}{l}</motion.button> })}
        {HABITS.length > 4 && <motion.button whileTap={{ scale: .95 }} onClick={() => setAll(!all)} aria-expanded={all} aria-controls="habit-list" className="min-h-[44px] px-3.5 rounded-2xl text-[12px] font-bold glass text-muted">{all ? 'Fewer' : `+${HABITS.filter(([k], i) => i >= 4 && !t.includes(k)).length} more`}</motion.button>}</div>
      <div className="flex items-center gap-1.5 mt-3"><span className="text-[11px] text-muted mr-1">{week}/7 days</span>{days.map(d => { const n = (log[d] || []).length; return <span key={d} role="img" aria-label={`${d}: ${n} habits`} className="w-7 h-7 rounded-full grid place-items-center text-[10px] font-bold" style={{ background: n ? `rgba(102,51,209,${Math.min(1, .25 + n * .15)})` : '#fff', color: n > 2 ? '#fff' : '#2A2438' }}>{n || ''}</span> })}</div>
    </div>
  </Card>
}

/* ── Focus: energy plan + timer folded into one card ── */
export function FocusSection() {
  const s = useSeason(); const I = s.icon; const [open, setOpen] = useState(false); const [tasks] = useStore('sf-plan', []); const [log] = useStore('sf-habits', {}); const done = (log[today()] || []).length
  const left = tasks.filter(t => !t.done).length
  return <>
    <Card className="overflow-hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="focus-body" className="w-full min-h-[56px] p-3.5 flex items-center gap-3 text-left">
        <IconMark tint={s.tint}><I size={22} className="text-amethyst" /></IconMark>
        <span className="flex-1 min-w-0"><span className="block font-bold text-plum text-sm">Habits, plan & focus</span><span className="block text-[11px] text-muted">{done} of {HABITS.length} habits today · {left ? `${left} task${left === 1 ? '' : 's'} left` : 'plan with your ' + s.energy.toLowerCase() + ' energy'} · timer</span></span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="w-9 h-9 rounded-full bg-white/70 grid place-items-center text-muted"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="m6 9 6 6 6-6"/></svg></motion.span></button>
    </Card>
    <AnimatePresence initial={false}>{open && <motion.div id="focus-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="overflow-hidden">
      <motion.div variants={stagger} initial="hidden" animate="show" className="flex flex-col gap-2.5 pt-2.5 wide:grid wide:grid-cols-2 wide:items-start"><Habits /><EnergyPlan /><FocusTimer /></motion.div></motion.div>}</AnimatePresence>
  </>
}
