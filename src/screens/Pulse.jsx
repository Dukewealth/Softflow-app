import { tx } from '../i18n.js'
import { useState, useEffect, useMemo } from 'react'
import { Avatar } from '../avatar'
import { useReducedMotion } from 'framer-motion'
import { QUOTES, todayIndex } from '../quotes'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, ArrowRight, Heart, X, Check, Smile, Meh, Frown, Laugh, Zap, BatteryLow, BatteryMedium, BatteryFull } from 'lucide-react'
import { IMG, RITUALS, FILTERS } from '../data'
import { useCycle, useName } from '../cycle'
import { LogActions } from '../components/LogSheets'
import { InstallCard } from '../components/InstallKit'
import { isNative } from '../native'
import { NotifyInvite } from '../notifyClient'
import { WelcomeCard } from '../welcomeClient'
import { BackupNudge } from '../components/Backup'
import { useSvgId, Card, Avatars, SectionTitle, SectionHeader, StatTile, PhotoCard, TINT as T, WeekStrip, Clock, ArrowBtn, stagger, rise, press, CycleRing, DropFill, Spark, CardAction, LanguageButton } from '../components/ui'

const PH = ['Menstrual', 'Follicular', 'Ovulatory', 'Luteal']
const windowLine = c => { const [a, b] = c.fertile; if (c.day < a) return tx("Fertile window in {0} day{1}", [a - c.day, a - c.day > 1 ? 's' : '']); if (c.day <= b) { const l = b - c.day; return l ? tx("Fertile window · {0} day{1} left", [l, l > 1 ? 's' : '']) : tx("Fertile window · last day") } return tx("Period in about {0} day{1}", [c.toPeriod, c.toPeriod > 1 ? 's' : '']) }
export default function Pulse({ go, active = true }) {
  const { c, ovulations } = useCycle(); const name = useName()
  // her own latest basal temperature (never a placeholder number)
  const lastTemp = useMemo(() => { const t = [...(ovulations || [])].filter(o => parseFloat(o.temp) >= 35).sort((a, b) => b.date.localeCompare(a.date))[0]; return t ? String(t.temp).replace(',', '.') : '' }, [ovulations])
  const [filter, setFilter] = useState('All')
  const [added, setAdded] = useState(() => { try { return JSON.parse(localStorage.getItem('sf-day') || '[]') } catch { return [] } })
  const [open, setOpen] = useState(null)
  const [sheet, setSheet] = useState(false)
  const [checkin, setCheckin] = useState(null)
  const [water, setWater] = useState(5)
  const toggleAdd = id => setAdded(a => { const n = a.includes(id) ? a.filter(x => x !== id) : [...a, id]; localStorage.setItem('sf-day', JSON.stringify(n)); return n })
  const list = RITUALS.filter(c => filter === 'All' || c.tags.includes(filter))
  const count = k => k === 'All' ? RITUALS.length : RITUALS.filter(r => r.tags.includes(k)).length
  const TINT = { All: '#E4D8FF', 'Cramps & Relief': '#F5CFF0', Rest: '#FDF1DC', Hydration: '#D7F2E1' }
  const h = new Date().getHours(), part = h < 12 ? tx("Good morning") : h < 18 ? tx("Good afternoon") : tx("Good evening")
  return (<motion.div variants={stagger} initial="hidden" animate="show">
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <motion.button whileTap={{ scale: .92 }} onClick={() => { history.pushState({ sfIn: 1 }, '', '/profile'); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0) }} aria-label={tx("Open your profile")} className="shrink-0 rounded-full"><Avatar size={48} ring="ring-[3px] ring-white shadow-sm" /></motion.button>
        <div className="min-w-0"><p className="text-xs text-muted">{tx("{0}, love", [part])}</p><p className="font-extrabold text-plum text-[17px] leading-tight">{tx("So glad you’re here{0}", [name === tx('love') ? '' : `, ${name}`])}</p></div>
      </div>
      <div className="flex items-center gap-2 shrink-0"><LanguageButton />
      <motion.button whileTap={{ scale: .9 }} aria-label={tx("Notifications")} className="relative w-12 h-12 rounded-full glass grid place-items-center text-plum shrink-0">
        <Bell size={20} /><span className="absolute top-3 right-3.5 w-2 h-2 rounded-full bg-amethyst ring-2 ring-white" />
      </motion.button></div>
    </header>
    <WeekStrip />

    <motion.div variants={rise} className="mt-4 relative h-[212px] tab:h-[300px] wide:h-[340px] rounded-[32px] overflow-hidden shadow-sm" style={{ background: 'linear-gradient(135deg,#B8A2F0,#9C82EA)' }}>
      <div className="absolute -right-14 -top-10 w-64 h-64 rounded-full bg-white/15" />
      <img decoding="async" fetchpriority="high" src={IMG.hero} srcSet={`${IMG.hero800} 800w, ${IMG.hero} 1600w`} sizes="(min-width: 768px) 360px, 46vw" alt={tx("Women embracing and smiling together")} className="absolute right-0 bottom-0 h-full w-[46%] object-cover object-[50%_22%] [mask-image:linear-gradient(to_right,transparent,black_30%)]" />
      <div className="relative p-5 flex flex-col h-full w-[60%] min-w-0">
        <span className="self-start bg-white/80 text-plum text-[11px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap">{tx("Day {0} · {1}", [c.day, tx(PH[c.phase])])}</span>
        <Affirm active={active} />
        <p className="text-white/85 text-xs">{windowLine(c)}</p>
        <motion.button whileTap={{ scale: .95 }} onClick={() => setSheet(true)} className="mt-auto self-start flex items-center gap-2 bg-white rounded-full pl-4 pr-1.5 h-11 text-[13px] font-bold text-plum shadow-sm whitespace-nowrap">
          {checkin ? tx("Checked in") : tx("Check in")}<span className="w-8 h-8 rounded-full bg-amethyst text-white grid place-items-center">{checkin ? <Check size={16} /> : <ArrowRight size={16} />}</span>
        </motion.button>
      </div>
    </motion.div>

    <WelcomeCard />
    <LogActions className="mt-3" />
    {!isNative && <InstallCard />}
    <NotifyInvite />
    <BackupNudge onGo={() => { history.pushState({ sfIn: 1 }, '', '/profile'); dispatchEvent(new PopStateEvent('popstate')); setTimeout(() => document.getElementById('backup')?.scrollIntoView({ block: 'start' }), 350) }} />

    <SectionHeader title={tx("Today for you")} />
    <motion.div variants={stagger} className="grid grid-cols-3 gap-2">
      <StatTile tint={T.sage} onClick={() => setWater(w => w >= 8 ? 0 : w + 1)} className="h-[104px] cursor-pointer" visual={<DropFill level={water / 8} />} value={`${water}/8`} label={tx("glasses · tap")} />
      <StatTile tint={T.pink} className="h-[104px]" visual={<Spark />} value={lastTemp ? `${lastTemp}°` : '–'} label={lastTemp ? tx("last temp logged") : tx("log a morning temp")} />
      <StatTile tint={T.lav} onClick={() => go?.('rhythm')} className="h-[104px] cursor-pointer" visual={<CycleRing day={c.day} total={c.len} size={40} />} value={c.late ? tx(c.late > 1 ? "{0} days late" : "{0} day late", [c.late]) : (c.sample ? '~' : '') + tx(c.toPeriod === 1 ? "{0} day" : "{0} days", [c.toPeriod])} label={c.late ? tx("that’s okay, love") : tx("until your period")} />
    </motion.div>

    <SectionHeader title={tx("Rituals for today")} right={<DayRing done={added.length} total={RITUALS.length} />} />
    <motion.div variants={rise} role="tablist" className="grid grid-cols-4 gap-2">
      {FILTERS.map(f => { const on = filter === f.k
        return <motion.button key={f.k} role="tab" aria-selected={on} whileTap={{ scale: .95 }} onClick={() => setFilter(f.k)}
          className="relative h-[76px] rounded-[20px] p-2 flex flex-col items-center justify-center text-center glass">
          {on && <motion.span layoutId="filterGlow" transition={{ type: 'spring', stiffness: 380, damping: 32 }} className="absolute inset-0 rounded-[20px] border-2 border-white shadow-[0_6px_18px_-6px_rgba(139,92,246,.45)]" style={{ background: TINT[f.k] }} />}
          <span className="relative"><ChipMark k={f.k} /></span>
          <span className="relative text-[12px] font-extrabold text-plum mt-1 leading-none">{tx(f.label || f.k)}</span>
          <span className={`relative text-[10px] font-semibold mt-1 leading-none ${on ? 'text-amethyst' : 'text-muted'}`}>{count(f.k)} {count(f.k) === 1 ? tx("idea") : tx("ideas")}</span>
        </motion.button> })}
    </motion.div>
    <motion.div layout className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 pt-3 pb-2 tab:grid tab:grid-cols-2 wide:grid-cols-3 tab:overflow-visible tab:mx-0 tab:px-0 tab:[&>*]:w-auto">
      <AnimatePresence mode="popLayout">
        {list.map((c, i) => { const on = added.includes(c.id)
          return <PhotoCard layout key={c.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { delay: i * .05 } }} exit={{ opacity: 0, scale: .94 }}
            fixed img={c.img} tint={c.tint} tag={c.why} title={c.title} meta={tx("{0} min", [c.mins])}>
              <p className="text-[12px] text-plum/75 leading-snug mt-1 line-clamp-2">{c.benefit}</p>
              <CardAction on={on} onClick={() => toggleAdd(c.id)} icon={on ? <Check size={14} /> : <span className="text-base leading-none">+</span>}>{on ? tx("In my day") : tx("Add to my day")}</CardAction>
          </PhotoCard> })}
      </AnimatePresence>
    </motion.div>
    <AnimatePresence>{sheet && <CheckIn onClose={() => setSheet(false)} onSave={d => { setCheckin(d); setSheet(false) }} initial={checkin} />}</AnimatePresence>
  </motion.div>)
}

function ChipMark({ k }) {
  const c = { All: '#8B5CF6', 'Cramps & Relief': '#D9467E', Rest: '#B45309', Hydration: '#16A34A' }[k]
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {k === 'All' && <><circle cx="12" cy="12" r="8" strokeDasharray="10 3" /><circle cx="12" cy="4" r="2" fill={c} /></>}
    {k === 'Cramps & Relief' && <><path d="M6 10h10v4a5 5 0 0 1-10 0v-4Z" /><path d="M16 11h1.5a2 2 0 0 1 0 4H16M9 4c0 1.5 1.5 1.5 1.5 3M12.5 4c0 1.5 1.5 1.5 1.5 3" /></>}
    {k === 'Rest' && <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />}
    {k === 'Hydration' && <path d="M12 3c-3.5 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6-6-11Z" />}
  </svg>
}
function CheckIn({ onClose, onSave, initial }) {
  const name = useName()
  const [d, setD] = useState(initial || { mood: null, energy: null, flow: null })
  const groups = [
    { k: 'mood', title: tx("How’s your heart?"), opts: [['Low', Frown], ['Okay', Meh], ['Good', Smile], ['Great', Laugh]] },
    { k: 'energy', title: tx("How’s your energy?"), opts: [['Drained', BatteryLow], ['Steady', BatteryMedium], ['Charged', BatteryFull], ['Wired', Zap]] },
    { k: 'flow', title: tx("Any bleeding today?"), opts: [['None'], ['Spotting'], ['Light'], ['Medium'], ['Heavy']] },
  ]
  return (<>
    <motion.div className="fixed inset-0 bg-plum/30 backdrop-blur-sm z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
    <motion.div role="dialog" aria-label={tx("Daily check-in")} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed bottom-0 left-0 right-0 max-w-[430px] tab:max-w-[560px] mx-auto bg-white rounded-t-[32px] z-[70] p-5" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>
      <div className="w-10 h-1.5 bg-gray-200 rounded-full mx-auto mb-3" />
      <div className="flex justify-between items-center"><h3 className="text-xl font-extrabold text-plum">{tx("Hi {0}, how are you?", [name])}</h3>
        <button onClick={onClose} aria-label={tx("Close")} className="w-11 h-11 rounded-full bg-base grid place-items-center"><X size={18} /></button></div>
      {groups.map(g => <div key={g.k} className="mt-4"><p className="text-sm font-semibold text-muted mb-2">{g.title}</p>
        <div className="flex gap-2 flex-wrap">{g.opts.map(([label, Icon]) => {
          const on = d[g.k] === label
          return <motion.button whileTap={{ scale: .93 }} key={label} onClick={() => setD({ ...d, [g.k]: label })}
            className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'bg-amethyst text-white' : 'bg-lav text-plum'}`}>
            {Icon && <Icon size={16} />}{label}</motion.button>
        })}</div></div>)}
      <p className="mt-5 text-[12px] text-muted italic font-serif">“{QUOTES[todayIndex()].q}” {QUOTES[todayIndex()].a && <span className="not-italic font-sans">— {QUOTES[todayIndex()].a}</span>}</p>
      <p className="text-[11px] text-muted mt-1">{tx("There are no wrong answers — just notice, gently.")}</p>
      <button disabled={!d.mood || !d.energy || !d.flow} onClick={() => onSave(d)} className="mt-4 w-full h-14 rounded-full bg-amethyst text-white font-bold disabled:opacity-40">{tx("Save — thank you for sharing")}</button>
    </motion.div>
  </>)
}

function DayRing({ done, total }) {
  const gid = useSvgId('dg')
  const R = 26, C = 2 * Math.PI * R
  return <div className="relative w-12 h-12 shrink-0" aria-label={tx("{0} of {1} rituals added", [done, total])}><svg viewBox="0 0 64 64" className="-rotate-90"><circle cx="32" cy="32" r={R} stroke="#fff" strokeWidth="7" fill="none" />
    <motion.circle cx="32" cy="32" r={R} stroke={`url(#${gid})`} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - done / total) }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
    <defs><linearGradient id={gid}><stop stopColor="#F4A6C0" /><stop offset="1" stopColor="#8B5CF6" /></linearGradient></defs></svg>
    <span className="absolute inset-0 grid place-items-center text-[11px] font-extrabold text-plum">{done}/{total}</span></div>
}

// each affirmation is pre-broken into ≤2 short lines so the size never changes and nothing re-wraps mid-animation
const AFFIRM = [[tx("You’re glowing")], [tx("Your body is worth"), tx("more than Matcha 🤏")], [tx("Rest is"), tx("productive too")], [tx("You are enough,"), tx("today")], [tx("Bright, bold & you")]]
function Affirm({ active = true }) {
  const pinned = new URLSearchParams(location.search).get('affirm')
  const [i, setI] = useState(() => +(pinned || 0)); const reduce = useReducedMotion()
  const [visible, setVisible] = useState(() => !document.hidden)
  useEffect(() => { const h = () => setVisible(!document.hidden); document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h) }, [])
  // one timer, only while Home is on screen and the page is visible; restarts cleanly, never stacks
  useEffect(() => { if (pinned != null || !active || !visible) return; const t = setTimeout(() => setI(n => (n + 1) % AFFIRM.length), 4000); return () => clearTimeout(t) }, [i, active, visible])
  const v = reduce ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: .3, delay: .15 } }, exit: { opacity: 0, transition: { duration: .15 } } }
    : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0, transition: { duration: .45, delay: .2, ease: [.22, 1, .36, 1] } }, exit: { opacity: 0, y: -10, transition: { duration: .22, ease: 'easeIn' } } }
  return <div className="relative mt-2.5 mb-1 h-[52px]" style={{ overflowX: "visible", overflowY: "clip" }} aria-live="polite" aria-atomic="true">
    <AnimatePresence initial={false}><motion.p key={i} {...v} className="absolute inset-0 flex flex-col justify-center text-white font-extrabold text-[clamp(15px,4.4vw,19px)] leading-[24px] whitespace-nowrap">
      {AFFIRM[i].map((l, k) => <span key={k} className="block">{l}</span>)}</motion.p></AnimatePresence></div>
}
