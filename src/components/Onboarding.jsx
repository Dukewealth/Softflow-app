import { tx } from '../i18n.js'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ShieldCheck, BellRing, Droplet, CalendarHeart } from 'lucide-react'
import { Card, IconMark, PrimaryButton, Blobs, LanguagePicker, TINT } from './ui'
import { LogoMark } from './Intro'
import { Stepper, Toggle, askNotify } from '../screens/Profile'
import { useCycle, keyOf, parseKey, addDays, fmt } from '../cycle'
import { px, PX } from '../data'
import { AvatarPicker } from '../avatar'
import { track, consented, setConsent } from '../analytics'
import { BarChart3 } from 'lucide-react'
import { LANG } from '../i18n.js'
import { cleanName, limitName, NAME_INPUT, isSubmitKey } from '../name'

// first run only: no logs yet and never onboarded
export const needsOnboarding = () => { try { if (location.pathname !== '/' || localStorage.getItem('sf-onboarded')) return false
  const c = JSON.parse(localStorage.getItem('sf-cycle') || '{}'); return !(c.periods || []).length } catch { return false } }
const PHOTOS = [[PX.obHello, tx("Smiling woman with curly hair standing in warm sunlight"), '45% 38%'], [PX.obName, tx("Smiling woman holding a notebook at home"), '50% 35%'], [PX.obCycle, tx("Smiling woman writing in her journal at home"), '50% 45%'], [PX.obRemind, tx("Smiling woman looking at her phone in a café"), '50% 30%']]
const STEPS = 4

export default function Onboarding({ onDone }) {
  const { profile, setProfile, savePeriod } = useCycle(); const reduce = useReducedMotion()
  const [i, setI] = useState(0); const [leaving, setLeaving] = useState(false); const [dir, setDir] = useState(1)
  const [f, setF] = useState({ name: profile.name, last: '', unsure: false, cycleLen: profile.cycleLen, periodLen: profile.periodLen, examReminder: false, periodReminder: false })
  const today = keyOf(), min = keyOf(addDays(new Date(), -90))
  const box = useRef(null), busy = useRef(false)
  // one step per tap, even on a fast double tap, and always start the new step at the top of the sheet
  const go = n => { if (busy.current || n < 0 || n > STEPS) return; busy.current = true; setTimeout(() => { busy.current = false }, 450)
    document.activeElement?.blur?.(); setDir(n > i ? 1 : -1); setI(n); window.scrollTo({ top: 0 }) }
  // follow the visible viewport so the on-screen keyboard never covers the input or the Continue button
  const [vh, setVh] = useState(null)
  useEffect(() => { const vv = window.visualViewport; if (!vv) return; const h = () => setVh(vv.height < innerHeight - 80 ? vv.height : null); vv.addEventListener('resize', h); return () => vv.removeEventListener('resize', h) }, [])
  // the keyboard only changes bottom padding; nothing above the name field moves while she types
  const kb = vh !== null
  const [usage, setUsage] = useState(consented); const [dateErr, setDateErr] = useState(''); const [photoMsg, setPhotoMsg] = useState('')
  const pickDate = val => { if (!val) { setDateErr(''); return setF(x => ({ ...x, last: '' })) }
    if (val > today) return setDateErr(tx("That date is in the future. Pick today or earlier."))
    if (val < min) return setDateErr(tx("Pick a date in the last 3 months, or tap Not sure."))
    setDateErr(''); setF(x => ({ ...x, last: val, unsure: false })) }
  const finish = (save = true) => { if (leaving) return
    if (save) { const name = cleanName(f.name) || profile.name
      if (name) try { localStorage.setItem('sf-name-set', '1') } catch {}
      setProfile({ name, cycleLen: f.cycleLen, periodLen: f.periodLen, examReminder: f.examReminder, periodReminder: f.periodReminder })
      if (f.last && !f.unsure) { const end = addDays(parseKey(f.last), f.periodLen - 1), today = new Date(); savePeriod({ start: f.last, end: keyOf(end > today ? today : end), flow: 'Medium', symptoms: [], note: '' }) } }
    try { localStorage.setItem('sf-onboarded', '1') } catch {}; track('onboarding_completed', { language: LANG }); setLeaving(true); setTimeout(onDone, reduce ? 200 : 460) }
  const toggle = async k => { const next = !f[k]; setF(x => ({ ...x, [k]: next })); if (next) await askNotify() }
  const v = { enter: d => reduce ? { opacity: 0 } : { opacity: 0, x: d * 48, filter: 'blur(6px)' }, show: { opacity: 1, x: 0, filter: 'blur(0px)' }, exit: d => reduce ? { opacity: 0 } : { opacity: 0, x: d * -48, filter: 'blur(6px)' } }
  const name = cleanName(f.name) || profile.name
  const needName = i === 1 && !cleanName(f.name)
  const body = [
    <><p className="text-xs font-semibold text-amethyst">{tx("Welcome to Softflow")}</p><h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight mt-1">{tx("Hi, we’re so glad you’re here")}</h1>
      <p className="text-sm text-muted mt-2 leading-relaxed">{tx("A gentle companion for your cycle, your body and your heart. Four tiny questions and your space is ready.")}</p>
      <LanguagePicker className="mt-5" /></>,
    <><h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("What should we call you?")}</h1><p className="text-sm text-muted mt-1">{tx("We’ll use it to greet you. Only you will see it.")}</p>
      <label className="block mt-4"><span className="sr-only">{tx("Your name")}</span><input id="ob-name" {...NAME_INPUT} value={f.name} onChange={e => { const v = limitName(e.target.value); setF(x => ({ ...x, name: v })) }} enterKeyHint="next" aria-describedby="ob-need"
        onBlur={() => setF(x => ({ ...x, name: cleanName(x.name) }))} onKeyDown={e => { if (isSubmitKey(e)) { e.preventDefault(); if (cleanName(f.name)) go(2) } }}
        className="w-full h-14 px-5 scroll-mt-24 scroll-mb-28 rounded-2xl bg-white/90 border border-white text-plum font-extrabold text-[18px] outline-none focus:ring-2 focus:ring-amethyst shadow-sm" placeholder={tx("Your name")} /></label>
      <p id="ob-need" aria-hidden={!needName} className={`text-[12px] text-muted mt-1.5 px-1 ${needName ? '' : 'invisible'}`}>{tx("Type your name to continue. A nickname is perfect.")}</p>
      <p className="text-sm font-bold text-plum mt-5">{tx("Add a photo")}{" "}<span className="font-medium text-muted">{tx("(optional)")}</span></p>
      <p className="text-[12px] text-muted mb-3">{tx("It becomes your Profile icon. It stays on this phone only.")}</p>
      <Card className="p-4"><AvatarPicker size={84} name={cleanName(f.name)} onSay={setPhotoMsg} /></Card>
      {photoMsg && <p role="status" className="text-[12px] text-muted mt-2 px-1">{photoMsg}</p>}</>,
    <><h1 className="text-[26px] font-extrabold text-plum tracking-tight leading-tight">{tx("When did your last period start?")}</h1><p className="text-sm text-muted mt-1">{tx("A rough date is perfect. You can change it any time in Cycle.")}</p>
      <div className="mt-3 flex gap-2"><label className="flex-1"><span className="sr-only">{tx("First day of your last period")}</span>
        <input type="date" value={f.last} min={min} max={today} aria-invalid={!!dateErr} onChange={e => pickDate(e.target.value)} className="w-full h-14 px-4 rounded-2xl bg-white/90 border border-white text-plum font-bold text-[15px] outline-none focus:ring-2 focus:ring-amethyst shadow-sm" /></label>
        <motion.button whileTap={{ scale: .96 }} onClick={() => { setDateErr(''); setF(x => ({ ...x, unsure: !x.unsure, last: '' })) }} aria-pressed={f.unsure} className={`h-14 px-4 rounded-2xl text-xs font-bold ${f.unsure ? 'bg-amethyst text-white' : 'bg-lav text-plum'}`}>{tx("Not sure")}</motion.button></div>
      {dateErr && <p role="alert" className="text-[12px] font-semibold text-[#B0305A] mt-1.5 px-1">{dateErr}</p>}
      {f.last && !dateErr && <p className="text-[12px] text-muted mt-1.5 px-1">{tx("Started {0}", [fmt(parseKey(f.last), { weekday: 'long', month: 'long', day: 'numeric' })])}</p>}
      <div className="flex flex-col gap-2 mt-3">
        <Card className="p-3 flex items-center gap-3"><IconMark tint={TINT.lav}><CalendarHeart size={22} className="text-amethyst" /></IconMark><div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{tx("Cycle length")}</p><p className="text-[11px] text-muted">{tx("Usually 21–35")}</p></div>
          <Stepper label={tx("cycle length")} unit={tx("days")} value={f.cycleLen} min={21} max={45} onChange={n => setF(x => ({ ...x, cycleLen: n }))} /></Card>
        <Card className="p-3 flex items-center gap-3"><IconMark tint={TINT.pink}><Droplet size={22} className="text-[#C2416B]" /></IconMark><div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{tx("Period length")}</p><p className="text-[11px] text-muted">{tx("Usually 3–7")}</p></div>
          <Stepper label={tx("period length")} unit={tx("days")} value={f.periodLen} min={2} max={10} onChange={n => setF(x => ({ ...x, periodLen: n }))} /></Card></div></>,
    <><h1 className="text-[26px] font-extrabold text-plum tracking-tight leading-tight">{tx("Gentle nudges, private by design")}</h1><p className="text-sm text-muted mt-1">{tx("Choose what helps. You can change these in Profile.")}</p>
      <div className="flex flex-col gap-2 mt-3">
        <Card className="p-3 flex items-center gap-3"><IconMark tint={TINT.pink}><Droplet size={22} className="text-[#C2416B]" /></IconMark><div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{tx("Period coming")}</p><p className="text-[11px] text-muted">{tx("About 2 days before")}</p></div><Toggle label={tx("Period coming reminder")} on={f.periodReminder} onClick={() => toggle('periodReminder')} /></Card>
        <Card className="p-3 flex items-center gap-3"><IconMark tint={TINT.sand}><BellRing size={22} className="text-amethyst" /></IconMark><div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{tx("Breast check")}</p><p className="text-[11px] text-muted">{tx("3–5 days after your period")}</p></div><Toggle label={tx("Breast check reminder")} on={f.examReminder} onClick={() => toggle('examReminder')} /></Card>
        <Card className="p-3 flex items-center gap-3" style={{ background: TINT.sage + 'B3' }}><IconMark tint="#FFFFFF"><ShieldCheck size={22} className="text-[#15803D]" /></IconMark><p className="flex-1 text-[12px] text-plum leading-snug"><b>{tx("Your data stays on your phone.")}</b>{" "}{tx("No account, and your health data is never sent anywhere.")}</p></Card></div>
      <Card className="p-3 flex items-center gap-3 mt-2"><IconMark tint={TINT.lav}><BarChart3 size={22} className="text-amethyst" /></IconMark><div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{tx("Share anonymous usage")}</p><p className="text-[11px] text-muted">{tx("Anonymous counts help us improve Softflow. Never your name, dates or health data.")}</p></div><Toggle label={tx("Share anonymous usage")} on={usage} onClick={() => { setConsent(!usage); setUsage(!usage) }} /></Card>
      <p className="text-[11px] text-muted mt-2 px-1">{tx("Reminders work while Softflow is open or installed on your home screen.")}</p></>,
  ]
  const done = i === STEPS
  return <motion.div role="dialog" aria-modal="true" aria-label={tx("Welcome to Softflow setup")} ref={box} className="relative min-h-dvh w-full bg-base" initial={false} style={{ pointerEvents: leaving ? 'none' : 'auto' }}
    animate={leaving ? (reduce ? { opacity: 0 } : { opacity: 0, scale: 1.03, filter: 'blur(8px)' }) : { opacity: 1 }} transition={{ duration: reduce ? .2 : .45, ease: [.4, 0, .2, 1] }}>
    <Blobs />
    <div className="relative max-w-[430px] tab:max-w-[560px] mx-auto min-h-dvh px-4 flex flex-col" style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top))' }}>
      <div className="flex items-center gap-3 h-11">
        {!done && <div className="flex-1 flex gap-1.5" role="progressbar" aria-label={tx("Setup progress")} aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={i + 1}>
          {Array.from({ length: STEPS }).map((_, n) => <span key={n} className="flex-1 h-1.5 rounded-full bg-lav overflow-hidden"><motion.span className="block h-full bg-amethyst rounded-full" initial={false} animate={{ width: n <= i ? '100%' : '0%' }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} /></span>)}</div>}
        {!done && <button onClick={() => finish(i > 0)} className="min-h-[44px] px-3 text-xs font-bold text-muted">{tx("Skip")}</button>}
      </div>
      {!done && <motion.div layoutId="ob-photo" className={`relative mt-3 ${i === 1 ? 'h-[clamp(96px,20svh,200px)]' : 'h-[clamp(120px,30svh,260px)]'} shrink-0 rounded-[28px] overflow-hidden shadow-sm border border-white/60`} style={{ background: TINT.lav }}>
        <AnimatePresence initial={false}><motion.img key={i} src={px(PHOTOS[i][0], 700)} alt={PHOTOS[i][1]} decoding="async" fetchpriority={i === 0 ? 'high' : undefined} style={{ objectPosition: PHOTOS[i][2] }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .5 }} className="absolute inset-0 w-full h-full object-cover" /></AnimatePresence>
        <span className="absolute left-3 top-3 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-bold text-plum">{tx("{0} of {1}", [i + 1, STEPS])}</span>
      </motion.div>}
      <div className="relative flex-1 mt-5">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={i} custom={dir} variants={v} initial="enter" animate="show" exit="exit" transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
            {done ? <div className="flex flex-col items-center text-center pt-[8svh]">
              <motion.div layoutId="ob-photo" className="glass rounded-[36px] p-4 shadow-lg shadow-violet-200"><LogoMark size={88} draw={!reduce} /></motion.div>
              <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight mt-6">{tx("You’re all set{0} 💜", [name ? `, ${name}` : ''])}</h1>
              <p className="text-sm text-muted mt-2 max-w-[300px] leading-relaxed">{f.last ? tx("We’ve noted your period from {0}. Your predictions grow kinder and smarter with every log.", [fmt(parseKey(f.last))]) : tx("Log your period when it comes and your predictions will grow with you.")}</p>
            </div> : body[i]}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="sticky bottom-0 -mx-4 px-4 pt-3 mt-4 flex gap-2 bg-gradient-to-t from-base via-base to-base/0" style={{ paddingBottom: kb ? 12 : 'calc(1rem + env(safe-area-inset-bottom))' }}>
        {i > 0 && !done && <motion.button whileTap={{ scale: .96 }} onClick={() => go(i - 1)} className="h-14 px-6 rounded-full bg-white/80 border border-white text-plum font-bold text-sm">{tx("Back")}</motion.button>}
        <PrimaryButton disabled={needName} aria-describedby={needName ? 'ob-need' : undefined} className="flex-1 !h-14 text-[15px]" onClick={() => done ? finish(true) : go(i + 1)}>{done ? tx("Take me home") : i === 0 ? tx("Let’s begin") : i === STEPS - 1 ? tx("Finish") : tx("Continue")}</PrimaryButton>
      </div>
    </div>
  </motion.div>
}
