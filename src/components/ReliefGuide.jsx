import { stepLine, flagsLine } from '../voiceText.js'
import { tx } from '../i18n.js'
import { useEffect, useRef, useState } from 'react'
import { track } from '../analytics'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Play, Pause, RotateCcw, AlertCircle, Timer, BookOpen } from 'lucide-react'
import { Card, PrimaryButton, Tag, Clock, TINT, VoiceToggle, TapToHear } from './ui'
import { speak, stop as voiceStop, preloadClips, audioUnlocked, unlockAudio, voiceOn } from '../voice'
import StepArt from './StepArt'
import { px, PX } from '../data'
import { tick, ends as flowEnds, startStep as flowStep, startSession as flowSession } from '../reliefFlow.js'

const NHS_PAIN = ['NHS', 'https://www.nhs.uk/conditions/period-pain/'], ACOG_DYS = ['ACOG', 'https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods'], MAYO_CR = [tx("Mayo Clinic"), 'https://www.mayoclinic.org/diseases-conditions/menstrual-cramps/diagnosis-treatment/drc-20374944']
const NHS_PMS = [tx("NHS PMS"), 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/'], MAYO_PMS = [tx("Mayo Clinic PMS"), 'https://www.mayoclinic.org/diseases-conditions/premenstrual-syndrome/diagnosis-treatment/drc-20376787']
const NSAID = tx("Ibuprofen or naproxen work best started at the first sign of pain. Take with food and follow the label dose. Paracetamol is an option if NSAIDs don’t suit you (asthma, stomach ulcers, kidney problems, pregnancy). If unsure, ask a pharmacist.")

// [key, title, how-to, minutes, art]
export const GUIDES = {
  Cramps: { img: px(PX.cramps), pos: '50% 38%', alt: tx("Woman at home holding her lower belly through cramps"), why: tx("Warmth, movement and anti-inflammatories ease the squeezing of the uterine muscle."), tint: TINT.pink, src: [NHS_PAIN, ACOG_DYS, MAYO_CR], steps: [
    ['heat', tx("Warmth on your lower belly"), tx("Place a heat pad or hot-water bottle wrapped in a cloth just below your belly button. Warm, never hot. Keep it on for 15–20 minutes while you do the next steps."), 3, 'heatBelly'],
    ['child', tx("Child’s pose"), tx("Kneel, big toes together, knees wide. Sit back to your heels, reach your arms forward and rest your forehead down. Hold for 5–8 slow breaths, rest, then repeat twice."), 2, 'childPose'],
    ['knees', tx("Knees-to-chest"), tx("Lie on your back and hug both knees in. Rock slowly side to side for 30 seconds. Rest, then repeat 3 times."), 2, 'kneesChest'],
    ['catcow', tx("Cat–cow"), tx("On hands and knees: breathe in, let your belly drop and look up; breathe out, round your back and tuck your chin. 8–10 slow rounds."), 2, 'catCow'],
    ['massage', tx("Clockwise belly massage"), tx("Lie back. With flat fingertips and a little oil, make slow circles clockwise around your belly button, spiralling out to your lower belly. 2–3 minutes, gentle pressure."), 3, 'massageCw'],
    ['nsaid', tx("Pain relief, the smart way"), NSAID, 1, 'nsaid'],
    ['tea', tx("Warm drink and water"), tx("Sip warm water or ginger tea. Ginger has been shown to ease period pain for some people. Keep drinking water through the day."), 2, 'gingerTea']],
    flags: [tx("Pain that pain relief and warmth don’t touch, or that stops your day"), tx("Pain that gets worse each cycle, or pain during sex"), tx("Fever, or pain with unusual discharge")] },
  'Lower back': { img: px(PX.back), pos: '50% 68%', alt: tx("Woman pressing her hands into her aching lower back"), why: tx("Period prostaglandins can tighten your low back. Warmth and slow, supported movement help it release."), tint: TINT.lav, src: [NHS_PAIN, ACOG_DYS, MAYO_CR], steps: [
    ['heat', tx("Warm your low back"), tx("Sit back against a wrapped heat pad placed across your lower back, at belt height. Keep it there 15–20 minutes, warm but comfortable."), 3, 'heatBack'],
    ['tilt', tx("Pelvic tilts"), tx("Lie on your back, knees bent, feet flat. Breathing out, gently press your low back into the floor; breathing in, release. 10 slow tilts."), 3, 'pelvicTilt'],
    ['twist', tx("Lying twist"), tx("Arms out wide. Let both knees fall to one side onto a pillow. Hold for 5 breaths, then switch sides. Repeat twice each way."), 3, 'supineTwist'],
    ['reach', tx("Side-reach child’s pose"), tx("From child’s pose, walk both hands to the right and breathe into your left side for 5 breaths. Then walk them to the left."), 3, 'sideReach'],
    ['walk', tx("Easy walk"), tx("A gentle 5–10 minute walk keeps your back moving and can lift your mood. Slow is perfect."), 2, 'backWalk'],
    ['sleep', tx("Rest on your side"), tx("Lie on your side with a pillow between your knees to keep your hips level. Pain relief can help too: take it with food and follow the label."), 1, 'sideSleep']],
    flags: [tx("Back pain with fever, or burning when you wee"), tx("Numbness or weakness in your legs"), tx("Back pain that continues outside your period")] },
  Fatigue: { img: px(PX.tired), pos: '50% 40%', alt: tx("Tired woman resting on a sofa"), why: tx("Blood loss, low iron and shifting hormones can drain you. Fuel, light and rest help."), tint: TINT.sand, src: [[tx("NHS iron"), 'https://www.nhs.uk/conditions/iron-deficiency-anaemia/'], NHS_PMS, MAYO_PMS], steps: [
    ['snack', tx("Water and an iron-rich snack"), tx("A glass of water plus beans, lentils, nuts, leafy greens or eggs. Add vitamin C (an orange or peppers) to help you absorb the iron."), 2, 'ironSnack'],
    ['light', tx("Get some daylight"), tx("Open a window or step outside for a few minutes. Daylight helps your body clock and alertness."), 3, 'daylight'],
    ['legs', tx("Legs up the wall"), tx("Lie on your back, bottom near a wall, and rest your legs up it. Arms soft by your sides. Stay 3–5 minutes."), 5, 'legsUp'],
    ['breath', tx("Slow breathing"), tx("Sit tall, breathe in for 4 and out for 6. Ten rounds calm your nervous system."), 3, 'slowBreath'],
    ['nap', tx("A short rest, not a long nap"), tx("If you can, rest for up to 20 minutes. Longer naps can leave you groggy. Aim for a regular bedtime tonight."), 2, 'nap']],
    flags: [tx("Tiredness with breathlessness, a racing heart or pale skin (possible anaemia)"), tx("Exhaustion that doesn’t lift after your period"), tx("Heavy periods every month")] },
  Bloating: { img: px(PX.bloat), pos: '50% 45%', alt: tx("Woman sitting on her bed with her hands on her belly"), why: tx("Hormones make you hold on to water and slow digestion. Less salt, warm drinks and movement help."), tint: TINT.sage, src: [NHS_PMS, MAYO_PMS, [tx("NHS bloating"), 'https://www.nhs.uk/conditions/bloating/']], steps: [
    ['salt', tx("Go easy on salt, keep drinking"), tx("Choose fresh food over salty snacks today and keep sipping water. It sounds backwards, but water helps your body let go of extra fluid."), 2, 'lessSalt'],
    ['mint', tx("Peppermint tea"), tx("A warm cup of peppermint tea can relax your gut and ease trapped wind. Sip slowly."), 2, 'peppermint'],
    ['ilu', tx("I-L-U belly massage"), tx("Stroke down your left side (I), across under your ribs and down the left (L), then up the right, across and down the left (U). Follow your gut’s direction. 2–3 minutes."), 3, 'iluMassage'],
    ['walk', tx("Gentle walk"), tx("A 10-minute stroll gets things moving. Swing your arms and breathe easy."), 4, 'gentleWalk'],
    ['wind', tx("Wind-relieving pose"), tx("Lie on your back, hug your right knee to your chest for 5 breaths, then your left. Repeat twice."), 2, 'windRelief'],
    ['twist', tx("Seated twist"), tx("Sit tall, cross one knee over the other and gently turn towards it. 5 breaths each side."), 1, 'seatedTwist'],
    ['left', tx("Rest on your left side"), tx("Lying on your left side with knees bent can be the comfiest position for a bloated tummy."), 1, 'leftSide']],
    flags: [tx("Bloating most days for 3 weeks or more"), tx("Bloating with weight loss, blood in your poo or feeling full quickly"), tx("Swelling that doesn’t ease after your period")] },
  Headache: { img: px(PX.gHead), pos: '50% 38%', alt: tx("Woman with eyes closed pressing her fingers to her temple"), why: tx("Falling estrogen before your period can trigger headaches. Water, cold and calm help."), tint: TINT.lav, src: [[tx("NHS headaches"), 'https://www.nhs.uk/conditions/headaches/'], [tx("Mayo Clinic"), 'https://www.mayoclinic.org/diseases-conditions/chronic-daily-headaches/in-depth/headaches/art-20046729'], NHS_PMS], steps: [
    ['water', tx("Drink a big glass of water"), tx("Dehydration makes headaches worse. Drink a full glass now, then sip through the day."), 2, 'water'],
    ['cold', tx("Cold on your forehead"), tx("Rest with a cold pack or cool flannel wrapped in a cloth on your forehead or the back of your neck. 10–15 minutes."), 5, 'coldForehead'],
    ['dark', tx("Dim the lights, rest your eyes"), tx("Lie down in a quiet, darker room and put your phone away for a while."), 3, 'darkRoom'],
    ['neck', tx("Gentle neck release"), tx("Drop your right ear to your right shoulder for 3 breaths, then the left. Roll your shoulders back 5 times."), 3, 'neckRoll'],
    ['meds', tx("Pain relief early"), tx("Ibuprofen or paracetamol work best taken early. Follow the label, and avoid taking pain relief on more than 10–15 days a month, as that can cause more headaches."), 2, 'headPain']],
    flags: [tx("A sudden, severe “worst ever” headache: call emergency services"), tx("Headache with fever, stiff neck, rash, confusion or weakness"), tx("Migraines with aura if you take the combined pill")] },
  'Low mood': { img: px(PX.gMood), pos: '50% 16%', alt: tx("Woman wrapped in a blanket holding a warm mug"), why: tx("Hormone dips can bring low or anxious days. Small kind actions really do help."), tint: TINT.pink, src: [NHS_PMS, MAYO_PMS, [tx("NHS PMDD"), 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/']], steps: [
    ['name', tx("Name what you feel"), tx("Write down three words for how you feel and one thing you need. Naming it softens it."), 3, 'journal'],
    ['breath', tx("Hand-on-heart breathing"), tx("One hand on your heart. Breathe in for 4 and out for 6, for 10 rounds."), 3, 'moodBreath'],
    ['walk', tx("Step outside"), tx("A 10-minute walk in daylight or greenery is one of the best natural mood lifts."), 5, 'outsideWalk'],
    ['reach', tx("Reach out to someone"), tx("Send a message to someone who makes you feel safe. You don’t need to explain everything."), 2, 'textFriend'],
    ['soft', tx("Something soft for tonight"), tx("A warm drink, a comforting meal and an early night. Go easy on alcohol and caffeine today."), 2, 'comfort']],
    flags: [tx("Feelings so strong they affect work, school or relationships each month (possible PMDD)"), tx("Low mood that lasts beyond your period"), tx("Thoughts of harming yourself: please call emergency services or a crisis line now")] },
  Nausea: { img: px(PX.gNausea), pos: '50% 58%', alt: tx("Woman resting under a blanket on the sofa with a cup of tea nearby"), why: tx("Prostaglandins can upset your stomach. Ginger, fresh air and small bites help."), tint: TINT.sage, src: [NHS_PAIN, [tx("NHS nausea"), 'https://www.nhs.uk/conditions/feeling-sick-nausea/'], MAYO_CR], steps: [
    ['sip', tx("Small sips of ginger"), tx("Sip ginger tea or cold water slowly, a little at a time, rather than big gulps."), 3, 'sips'],
    ['air', tx("Fresh air"), tx("Sit near an open window or step outside and breathe slowly."), 3, 'freshAir'],
    ['p6', tx("Wrist pressure point (P6)"), tx("Place 3 fingers below your wrist crease, between the two tendons. Press firmly with your thumb for 2–3 minutes on each wrist."), 3, 'p6'],
    ['bites', tx("Small, plain bites"), tx("Try dry crackers or toast. Eat small amounts often and avoid greasy or spicy foods for now."), 3, 'crackers'],
    ['prop', tx("Rest propped up"), tx("Rest sitting up or propped on pillows rather than lying flat, especially after eating."), 3, 'propped']],
    flags: [tx("Vomiting that won’t stop, or you can’t keep fluids down"), tx("Nausea with a missed period: take a pregnancy test"), tx("Severe pain on one side, fever or fainting")] },
  'Tender breasts': { img: px(PX.gTender), pos: '50% 62%', alt: tx("Woman in a pink sweater resting her hands gently on her chest"), why: tx("Hormones before your period can make breasts swollen and sore. Support and warmth or cold help."), tint: TINT.sand, src: [[tx("Mayo Clinic"), 'https://www.mayoclinic.org/diseases-conditions/breast-pain/diagnosis-treatment/drc-20350428'], [tx("NHS breast pain"), 'https://www.nhs.uk/conditions/breast-pain/'], NHS_PMS], steps: [
    ['bra', tx("Wear a supportive bra"), tx("A soft, well-fitted bra (or a sports bra) reduces movement. Many find a soft bra at night helps too."), 2, 'bra'],
    ['compress', tx("Cold or warm compress"), tx("Hold a cold pack wrapped in a cloth, or a warm flannel, against the sore area for 10–15 minutes. Use whichever feels better."), 5, 'chestCompress'],
    ['diet', tx("Ease off caffeine and salt"), tx("Swap coffee for water or herbal tea for a few days. Some people find this eases tenderness."), 2, 'lessCaffeine'],
    ['open', tx("Gentle chest opener"), tx("Clasp your hands behind your head and slowly open your elbows wide. 5 breaths, 3 times."), 3, 'chestOpen'],
    ['sleep', tx("Sleep supported"), tx("Sleep on your side or back, hugging a pillow so your breasts are supported. Pain relief can help: follow the label."), 3, 'sleepSupport']],
    flags: [tx("A new lump or a change that stays after your period"), tx("Pain in one spot that doesn’t follow your cycle"), tx("Redness, heat or fever (possible infection)")] },
}

const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
export default function ReliefGuide({ sym }) {
  const g = GUIDES[sym], steps = g.steps, N = steps.length + 1, reduce = useReducedMotion()
  const [dir, setDir] = useState(1)
  const [done, setDoneAll] = useState(() => { try { return JSON.parse(localStorage.getItem('sf-relief-done') || '{}') } catch { return {} } })
  const mine = done[sym] || [], setMine = f => setDoneAll(d => { const n = { ...d, [sym]: f(d[sym] || []) }; localStorage.setItem('sf-relief-done', JSON.stringify(n)); return n })
  // timer state lives in one object driven by the pure tick() in src/reliefFlow.js (step mode auto-advances to the next step)
  const [st, setSt] = useState({ mode: null, i: 0, left: 0, run: false }), { mode, left, run } = st
  const i = st.i, setI = n => setSt(x => ({ ...x, i: typeof n === 'function' ? n(x.i) : n }))
  const ends = flowEnds(steps), TOTAL = ends.at(-1)
  // speak a slide right away (call from the tap itself so mobile browsers allow it)
  const [blocked, setBlocked] = useState(false), onBlk = () => setBlocked(true)
  const say = n => { setBlocked(false); const t = steps[n]; if (t) speak(stepLine(t), null, onBlk); else if (n === steps.length) speak(flagsLine(tx("When to see a doctor"), g.flags), null, onBlk) }
  useEffect(() => { setSt({ mode: null, i: 0, left: 0, run: false }); voiceStop(); preloadClips([...steps.map(stepLine), flagsLine(tx("When to see a doctor"), g.flags)]); track('feature_used', { feature: 'relief_guide_opened', id: String(sym).toLowerCase().replace(/[^a-z0-9]+/g, '_') }) }, [sym])
  // the first card speaks the moment the guide appears (after any tap on the page; otherwise a gentle "Tap to hear")
  useEffect(() => { if (audioUnlocked()) say(0); else if (voiceOn()) setBlocked(true) }, [sym])
  useEffect(() => { if (!run) return; const t = setInterval(() => setSt(x => tick(x, steps)), 1000); return () => clearInterval(t) }, [run])
  // the timer moved on by itself: mark the finished step, slide forward, buzz and read the new step
  const prevI = useRef(i)
  useEffect(() => { const from = prevI.current; prevI.current = i; if (!mode || i <= from) return
    if (from < steps.length) setMine(m => m.includes(steps[from][0]) ? m : [...m, steps[from][0]]); setDir(1); try { navigator.vibrate?.(150) } catch {}
    say(i) }, [i, mode])
  const go = n => { if (n < 0 || n >= N) return; setDir(n > i ? 1 : -1); setSt(x => ({ ...x, i: n, mode: null, run: false })); prevI.current = n; say(n) }
  const startSession = () => { setSt(x => flowSession(x, steps)); say(i < steps.length ? i : 0) }
  const startStep = () => { setSt(x => flowStep(x, steps)); say(i) }
  const toggle = () => { if (run) { voiceStop(); setSt(x => ({ ...x, run: false })) } else { setSt(x => ({ ...x, run: true })); say(i) } }
  useEffect(() => () => { voiceStop() }, [])
  const mins = Math.round(TOTAL / 60)
  const flagSlide = i === steps.length, s = steps[i]
  const isDone = s && mine.includes(s[0])
  return <Card className="overflow-hidden" data-shot="protocol">
    {g.img && <div className="relative h-[120px] tab:h-[200px] wide:h-[240px]"><img src={g.img} alt={g.alt} style={{ objectPosition: g.pos }} decoding="async" className="absolute inset-0 w-full h-full object-cover" /></div>}
    <div className="px-4 pt-4 pb-3" style={{ background: g.tint }}>
      <div className="flex items-center justify-between gap-2"><Tag className="truncate min-w-0">{tx("For {0}", [tx(sym).toLowerCase()])}</Tag><span className="flex items-center gap-2"><Clock>{tx("{0} min", [mins])}</Clock><VoiceToggle /></span></div>
      <TapToHear show={blocked} onTap={() => { unlockAudio(); say(i) }} className="mt-2" />
      <p className="text-[12px] text-plum mt-2 leading-snug">{g.why}</p>
      <div className="mt-3 rounded-2xl bg-white/80 p-2.5 flex items-center gap-2.5">
        <div className="flex-1 min-w-0"><p className="text-[20px] font-extrabold text-plum tabular-nums leading-none">{mode === 'session' ? fmt(left) : fmt(TOTAL)}</p>
          <p className="text-[11px] text-muted truncate mt-1">{mode === 'session' ? (left ? tx("Step {0} of {1} · follow along", [Math.min(i + 1, steps.length), steps.length]) : tx("Beautifully done, love")) : tx("{0}-minute guided session", [mins])}</p></div>
        {mode === 'session' && <button onClick={() => { voiceStop(); setSt({ mode: null, i: 0, left: 0, run: false }); prevI.current = 0 }} aria-label={tx("Reset session")} className="w-11 h-11 rounded-full bg-white border border-white grid place-items-center text-plum"><RotateCcw size={16} /></button>}
        <motion.button whileTap={{ scale: .95 }} onClick={() => mode === 'session' && left ? toggle() : startSession()} className="h-11 px-4 rounded-full bg-amethyst text-white font-bold text-sm flex items-center gap-1.5 shadow-md shadow-violet-300">
          {mode === 'session' && run ? <><Pause size={15} />{tx("Pause")}</> : <><Play size={15} />{mode === 'session' && left ? tx("Resume") : tx("Start")}</>}</motion.button>
      </div>
    </div>
    <div className="relative h-[220px] tab:h-[280px] overflow-hidden" style={{ background: flagSlide ? '#FBE4EE' : '#F1ECFB' }}>
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div key={sym + i} onClick={() => say(i)} className="absolute inset-0 grid place-items-center cursor-pointer" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.25}
          onDragEnd={(_, { offset }) => { if (offset.x < -60) go(i + 1); else if (offset.x > 60) go(i - 1) }}
          initial={reduce ? { opacity: 0 } : { x: `${dir * 100}%`, opacity: .4 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { x: `${-dir * 100}%`, opacity: .4 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
          {flagSlide ? <div className="text-center px-6"><AlertCircle size={40} className="mx-auto text-[#C2416B]" /><p className="font-extrabold text-plum text-[18px] mt-2">{tx("When to see a doctor")}</p><p className="text-[12px] text-plum mt-1">{tx("Please don’t push through these. You deserve care.")}</p></div>
            : <div className="absolute inset-0 px-4 pt-11 pb-5"><StepArt k={s[4]} title={tx("Illustration: {0}", [s[1]])} /></div>}
        </motion.div>
      </AnimatePresence>
      <div className="absolute top-3 left-3"><Tag>{flagSlide ? tx("Red flags") : tx("Step {0} of {1}", [i + 1, steps.length])}</Tag></div>
      {s && isDone && <span role="img" className="absolute top-3 right-3 w-8 h-8 rounded-full bg-amethyst text-white grid place-items-center" aria-label={tx("Step done")}><Check size={15} /></span>}

    </div>
    <div className="p-4 pt-2" style={{ background: g.tint + '99' }}>
      <div className="flex justify-center gap-0.5 -mt-2 mb-1">{Array.from({ length: N }, (_, n) => <button key={n} onClick={() => go(n)} aria-label={n === steps.length ? tx("Red flags") : tx("Step {0}", [n + 1])} className="p-1.5"><span className={`block h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-amethyst' : n < steps.length && mine.includes(steps[n][0]) ? 'w-1.5 bg-amethyst/60' : 'w-1.5 bg-plum/25'}`} /></button>)}</div>
      {flagSlide ? <><ul className="space-y-2">{g.flags.map(f => <li key={f} className="flex gap-2.5 text-[13px] text-plum leading-snug"><AlertCircle size={16} className="text-[#C2416B] shrink-0 mt-0.5" />{f}</li>)}</ul>
        <button onClick={() => dispatchEvent(new Event('sf-doctor'))} className="mt-2 min-h-[44px] text-xs font-bold text-amethyst">{tx("See all signs in “When to see a doctor” ↓")}</button></>
        : <><div className="flex items-start justify-between gap-2"><h3 className="font-extrabold text-plum text-[16px] leading-tight">{s[1]}</h3><Clock>{tx("{0} min", [s[3]])}</Clock></div>
          <p className="text-[13px] text-plum mt-1.5 leading-snug">{s[2]}</p>
          <button onClick={() => mode === 'step' && left ? toggle() : startStep()} className="mt-2 min-h-[44px] px-3 rounded-full bg-white/80 border border-white text-plum text-xs font-bold flex items-center gap-1.5">
            <Timer size={14} className="text-amethyst" />{mode === 'step' ? `${fmt(left)} · ${run ? tx("Pause") : left ? tx("Resume") : tx("Again")}` : tx("Time this step ({0} min)", [s[3]])}</button></>}
      <div className="flex items-center gap-2 mt-3">
        <button onClick={() => go(i - 1)} disabled={!i} aria-label={tx("Previous step")} className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronLeft size={18} /></button>
        {flagSlide ? <PrimaryButton onClick={() => { setMine(() => []); go(0) }} className="flex-1">{tx("Start again")}</PrimaryButton>
          : <PrimaryButton onClick={() => { setMine(m => m.includes(s[0]) ? m.filter(x => x !== s[0]) : [...m, s[0]]); if (!isDone) go(i + 1) }} className={`flex-1 flex items-center justify-center gap-2 ${isDone ? '!bg-[#D7F2E1] !text-plum !shadow-none' : ''}`}>{isDone ? <><Check size={16} />{tx("Done")}</> : tx("Mark as done")}</PrimaryButton>}
        <button onClick={() => go(i + 1)} disabled={i === N - 1} aria-label={tx("Next step")} className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronRight size={18} /></button>
      </div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted mt-3"><BookOpen size={12} />{tx("Sources:")}{g.src.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener" className="font-bold text-amethyst underline min-h-[24px] inline-flex items-center">{n}</a>)}</p>
    </div>
  </Card>
}
