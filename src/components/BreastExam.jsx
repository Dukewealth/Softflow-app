import { examLine } from '../voiceText.js'
import { WEB_ICON } from '../notifyIcon.js'
import { tx } from '../i18n.js'
import { askNotify } from '../screens/Profile'
import { isNative } from '../native'
import { useCycle } from '../cycle'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Heart, BellRing, BellPlus, RotateCw, ListChecks, Scale, X } from 'lucide-react'
import { IMG } from '../data'
import { Card, SectionHeader, PhotoCard, PrimaryButton, Disclosure, IconMark, Clock, Tag, TINT, rise, VoiceToggle, TapToHear, AutoToggle } from './ui'
import { useAutoFlow } from '../useAutoFlow.js'
import { minsToSecs } from '../autoFlow.js'

export const STEPS = [
  { k: 'mirror', t: tx("Mirror Check"), time: tx("1 min"), img: '/images/bse-mirror.webp', alt: tx("Line drawing: woman standing with hands on hips, looking ahead as in a mirror"), tint: '#F5CFF0', d: tx("Stand relaxed, shoulders straight, hands on hips. Look for changes in size, shape, skin dimpling, redness or swelling.") },
  { k: 'arms', t: tx("Arms Raised"), time: tx("1 min"), img: '/images/bse-arms.webp', alt: tx("Line drawing: woman with both hands raised behind her head"), tint: '#C9B8F5', d: tx("Raise both arms overhead and look again — the same changes, plus any pulling of the skin as you move.") },
  { k: 'lying', t: tx("Lying Down Palpation"), time: tx("2 min"), img: '/images/bse-lying.webp', alt: tx("Line drawing: woman lying back with a folded towel under her shoulder, checking with flat fingers"), tint: '#D7F2E1', d: tx("Lie back with a pillow under one shoulder. Use the flat pads of your 3 middle fingers, with light, medium, then firm pressure.") },
  { k: 'pattern', t: tx("Circular / Up-Down Pattern"), time: tx("3 min"), img: '/images/bse-pattern.webp', alt: tx("Illustration of three exam patterns: circles, wedges and up-and-down lines"), tint: '#FBE4EE', d: tx("Move in small coin-sized circles, following an up-and-down “lawnmower” pattern so you cover collarbone to bra line, armpit to cleavage.") },
  { k: 'underarm', t: tx("Underarm & Nipple Check"), time: tx("1 min"), img: '/images/bse-underarm.webp', alt: tx("Line drawing: woman with one arm raised, checking under her arm"), tint: '#E4D8FF', d: tx("Feel up into the armpit and around the collarbone. Gently look at each nipple for changes in direction, rash or unexpected fluid.") },
]
function Bloom() {
  return <div className="absolute inset-0 pointer-events-none overflow-hidden">{Array.from({ length: 14 }).map((_, i) => {
    const a = (i / 14) * Math.PI * 2, r = 90 + (i % 3) * 30
    return <motion.span key={i} className="absolute left-1/2 top-1/2" initial={{ x: 0, y: 0, scale: 0, opacity: 1 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, scale: [0, 1.2, 1], opacity: [1, 1, 0] }} transition={{ duration: 1.8, delay: i * .04, repeat: Infinity, repeatDelay: 1 }}>
      <Heart size={14 + (i % 3) * 4} className="fill-[#F4A6C0] text-[#F4A6C0]" /></motion.span> })}</div>
}
export default function BreastExam() {
  const { profile, setProfile } = useCycle(); const name = profile.name || tx('love')
  const [started, setStarted] = useState(false); const [i, setI] = useState(0); const [dir, setDir] = useState(1)
  const [done, setDoneRaw] = useState(() => { try { return JSON.parse(localStorage.getItem('sf-exam-done') || '[]') } catch { return [] } }); const setDone = f => setDoneRaw(d => { const n = typeof f === 'function' ? f(d) : f; localStorage.setItem('sf-exam-done', JSON.stringify(n)); return n });
  const [openList, setOpenList] = useState(false); const [openNormal, setOpenNormal] = useState(false); const [flip, setFlip] = useState(false)
  const rem = profile.examReminder, setRem = v => setProfile({ examReminder: v }); const [msg, setMsg] = useState('')
  const go = n => { if (n < 0 || n >= STEPS.length) return; setDir(n > i ? 1 : -1); setI(n) }
  const mark = k => setDone(d => d.includes(k) ? d.filter(x => x !== k) : [...d, k])
  const complete = done.length === STEPS.length, s = STEPS[i]
  // hands-free: each step speaks as it appears; when its minutes are up it is marked done and the next one slides in
  const [paused, setPaused] = useState(false)
  const auto = useAutoFlow({ active: started && !complete, cardKey: i, text: examLine(s), secs: minsToSecs(s.time), paused,
    onNext: () => { if (!done.includes(s.k)) mark(s.k); if (i < STEPS.length - 1) go(i + 1) } })
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2600); return () => clearTimeout(t) }, [msg])
  async function reminder() {
    const next = !rem; setRem(next)
    if (!next) return setMsg(tx("Reminder turned off"))
    let note = tx("We’ll gently remind you 3–5 days after your period")
    const ok = await askNotify(); if (!ok) note += ' (in-app)'
    else if (!isNative && 'Notification' in window) { try { new Notification('Softflow', { ...WEB_ICON, body: tx("Your monthly self-exam reminder is on. You’re taking such good care of you."), icon: '/icon-192.png' }) } catch {} }
    setMsg(note)
  }
  const status = complete ? tx("Done this month 💜") : done.length ? tx("{0} of {1} steps done", [done.length, STEPS.length]) : tx("Not started this month")
  return <>
    <SectionHeader title={tx("Breast self-exam")} sub={tx("Know your normal. Best 3–5 days after your period ends.")} />
    {!started ? <PhotoCard w="w-full" img={IMG.examIntro} alt={tx("Smiling woman")} tint={TINT.pink} tag={tx("5 steps")} meta={tx("8 min")} title={tx("Eight loving minutes, once a month")} data-shot="exam">
      <p className="text-[12px] text-plum/75 mt-1 leading-snug">{tx("A gentle, guided check-in with your body, at your own pace.")}</p>
      <div className="flex items-center justify-between mt-3"><span className="text-[11px] font-semibold text-muted">{status}</span><span className="text-[11px] font-bold text-amethyst">{done.length}/{STEPS.length}</span></div>
      <div className="h-2 rounded-full bg-white/80 mt-1.5 overflow-hidden"><motion.div className="h-full bg-amethyst rounded-full" animate={{ width: `${done.length / STEPS.length * 100}%` }} /></div>
      <PrimaryButton onClick={() => { setStarted(true); setI(Math.min(done.length, STEPS.length - 1)) }} className="mt-3 w-full flex items-center justify-center gap-2"><Heart size={16} className="fill-white" />{done.length && !complete ? tx("Continue your check") : tx("Start your check")}</PrimaryButton>
    </PhotoCard> :
    <Card className="overflow-hidden" data-shot="exam">
      <div className="relative h-[300px] tab:h-[400px] overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div key={i} custom={dir} className="absolute inset-0" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.25}
            onDragEnd={(_, { offset }) => { if (offset.x < -60) go(i + 1); else if (offset.x > 60) go(i - 1) }}
            initial={{ x: `${dir * 100}%`, opacity: .4 }} animate={{ x: 0, opacity: 1 }} exit={{ x: `${-dir * 100}%`, opacity: .4 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
            <div className="absolute inset-0" style={{ background: s.tint }} /><img decoding="async" src={s.img} alt={s.alt} width="720" height="600" draggable={false} className="absolute inset-0 w-full h-full object-contain mix-blend-multiply" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
          <Tag>{tx("Step {0} of {1}", [i + 1, STEPS.length])}</Tag>
          <button onClick={() => setStarted(false)} aria-label={tx("Close guide")} className="w-9 h-9 rounded-full bg-white/85 grid place-items-center text-plum"><X size={16} /></button>
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1.5">{STEPS.map((x, n) => <button key={n} onClick={() => go(n)} aria-label={tx("Step {0}", [n + 1])} className="p-1"><span className={`block h-1.5 rounded-full transition-all ${n === i ? 'w-6 bg-plum' : 'w-1.5 bg-plum/30'}`} /></button>)}</div>
      </div>
      <div className="p-4" style={{ background: s.tint + '99' }}>
        <div className="flex items-center justify-between gap-2"><h3 className="font-extrabold text-plum text-[16px] leading-tight">{s.t}</h3><Clock>{s.time}</Clock></div>
        <p className="text-[12px] text-plum/75 mt-1 leading-snug">{s.d}</p>
        <div className="flex flex-wrap items-center gap-2 mt-2">{!complete && <AutoToggle paused={paused} onToggle={() => setPaused(p => !p)} />}<VoiceToggle /><TapToHear show={auto.blocked && !paused} onTap={auto.hear} />
          {!complete && !paused && <span className="text-[11px] font-bold text-plum/70 tabular-nums" aria-live="off">{`${Math.floor(auto.left / 60)}:${String(auto.left % 60).padStart(2, '0')}`}</span>}</div>
        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => go(i - 1)} disabled={!i} aria-label={tx("Previous step")} className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronLeft size={18} /></button>
          <PrimaryButton onClick={() => { if (!done.includes(s.k)) mark(s.k); if (i < STEPS.length - 1) go(i + 1) }} className={`flex-1 flex items-center justify-center gap-2 ${done.includes(s.k) ? '!bg-[#D7F2E1] !text-plum !shadow-none' : ''}`}>
            {done.includes(s.k) ? <><Check size={16} />{tx("Done")}</> : tx("Mark as done")}</PrimaryButton>
          <button onClick={() => go(i + 1)} disabled={i === STEPS.length - 1} aria-label={tx("Next step")} className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronRight size={18} /></button>
        </div>
      </div>
    </Card>}

    <div className="flex flex-col gap-2.5 mt-3 tab:grid tab:grid-cols-2 tab:items-start">
      <Disclosure title={tx("Your checklist")} sub={status} icon={<IconMark tint={TINT.lav}><ListChecks size={22} className="text-amethyst" /></IconMark>} open={openList} setOpen={setOpenList}>
        <div className="relative px-3 pb-3">
          <div className="flex flex-col gap-1">{STEPS.map((x, n) => { const on = done.includes(x.k)
            return <motion.button whileTap={{ scale: .98 }} key={x.k} onClick={() => mark(x.k)} aria-pressed={on} className="min-h-[48px] flex items-center gap-3 rounded-2xl px-2 text-left">
              <motion.span animate={{ scale: on ? [1, 1.25, 1] : 1, backgroundColor: on ? '#6633D1' : 'rgba(255,255,255,.8)' }} className="w-7 h-7 rounded-full grid place-items-center border border-white">{on && <Check size={14} className="text-white" />}</motion.span>
              <span className="w-9 h-9 rounded-xl grid place-items-center text-xs font-extrabold text-plum" style={{ background: x.tint }}>{n + 1}</span>
              <span className={`text-sm font-semibold ${on ? 'text-muted line-through decoration-amethyst/50' : 'text-plum'}`}>{x.t}</span></motion.button> })}</div>
          <AnimatePresence>{complete && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-white/90 rounded-2xl grid place-items-center text-center p-5">
            <Bloom /><div className="relative"><div className="w-14 h-14 mx-auto rounded-full grid place-items-center" style={{ background: TINT.pink }}><Heart size={26} className="fill-amethyst text-amethyst" /></div>
              <p className="text-[18px] font-extrabold text-plum mt-2">{tx("You did it, {0}", [name])}</p><p className="text-[12px] text-muted mt-1">{tx("“Caring for myself is not self-indulgence, it is self-preservation…” Audre Lorde. See you next month, love.")}</p>
              <PrimaryButton onClick={() => { setDone([]); setI(0) }} className="mt-3 !h-11">{tx("Start fresh")}</PrimaryButton></div>
          </motion.div>}</AnimatePresence>
        </div>
      </Disclosure>

      <Disclosure title={tx("Normal, or worth a chat?")} sub={tx("Tap the card to flip")} icon={<IconMark tint={TINT.sage}><Scale size={22} className="text-amethyst" /></IconMark>} open={openNormal} setOpen={setOpenNormal}>
        <div className="px-3 pb-3 h-[250px] [perspective:1200px]">
          <motion.div onClick={() => setFlip(f => !f)} animate={{ rotateY: flip ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} className="relative w-full h-full cursor-pointer [transform-style:preserve-3d]">
            <div className="absolute inset-0 rounded-2xl p-4 [backface-visibility:hidden]" style={{ background: TINT.sage }}>
              <p className="text-sm font-bold text-plum">{tx("What’s usually normal")}</p>
              <ul className="text-[13px] text-plum/80 mt-2 space-y-1.5 list-disc pl-4">
                <li>{tx("One breast a little bigger, or shaped differently")}</li><li>{tx("Lumpy, tender or fuller texture before your period")}</li><li>{tx("A firm ridge along the lower curve (the underwire area)")}</li><li>{tx("Visible veins, stretch marks, or a few hairs on the areola")}</li></ul>
              <span className="absolute bottom-3 right-4 flex items-center gap-1 text-[11px] font-semibold text-muted"><RotateCw size={13} />{tx("Tap to flip")}</span>
            </div>
            <div className="absolute inset-0 rounded-2xl p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: TINT.pink }}>
              <p className="text-sm font-bold text-plum">{tx("Worth a gentle chat with your doctor")}</p>
              <ul className="text-[13px] text-plum/80 mt-2 space-y-1.5 list-disc pl-4">
                <li>{tx("A new lump or thickening that stays after your period")}</li><li>{tx("Skin dimpling, puckering, redness or an “orange-peel” look")}</li><li>{tx("A nipple that newly turns inward, or fluid (esp. bloody)")}</li><li>{tx("Swelling or a lump in the armpit or near the collarbone")}</li></ul>
              <p className="text-[11px] text-muted mt-2">{tx("Most changes turn out to be benign. Checking is self-care, not cause for panic.")}</p>
            </div>
          </motion.div>
        </div>
      </Disclosure>

      <Card className="p-3.5 flex items-center gap-3">
        <IconMark tint={TINT.sand}>{rem ? <BellRing size={22} className="text-amethyst" /> : <BellPlus size={22} className="text-amethyst" />}</IconMark>
        <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Post-period reminder")}</p><p className="text-[11px] text-muted">{rem ? tx("On · 3–5 days after your period") : tx("A gentle nudge each month")}</p></div>
        <motion.button whileTap={{ scale: .95 }} onClick={reminder} aria-pressed={rem} className={`h-10 px-4 rounded-full text-xs font-bold ${rem ? 'bg-[#D7F2E1] text-plum' : 'bg-amethyst text-white shadow-md shadow-violet-300'}`}>{rem ? tx("On") : tx("Remind me")}</motion.button>
      </Card>
    </div>
    <AnimatePresence>{msg && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-28 left-4 right-4 max-w-[398px] mx-auto glass !bg-white/95 text-plum font-bold text-xs rounded-full px-4 py-3 z-50 text-center">{msg}</motion.div>}</AnimatePresence>
  </>
}
