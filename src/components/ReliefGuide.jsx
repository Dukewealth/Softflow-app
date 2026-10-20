import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Play, Pause, RotateCcw, AlertCircle, Timer, BookOpen } from 'lucide-react'
import { Card, PrimaryButton, Tag, Clock, TINT } from './ui'
import StepArt from './StepArt'
import { px, PX } from '../data'

const NHS_PAIN = ['NHS', 'https://www.nhs.uk/conditions/period-pain/'], ACOG_DYS = ['ACOG', 'https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods'], MAYO_CR = ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/menstrual-cramps/diagnosis-treatment/drc-20374944']
const NHS_PMS = ['NHS PMS', 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/'], MAYO_PMS = ['Mayo Clinic PMS', 'https://www.mayoclinic.org/diseases-conditions/premenstrual-syndrome/diagnosis-treatment/drc-20376787']
const NSAID = 'Ibuprofen or naproxen work best started at the first sign of pain. Take with food and follow the label dose. Paracetamol is an option if NSAIDs don’t suit you (asthma, stomach ulcers, kidney problems, pregnancy). If unsure, ask a pharmacist.'

// [key, title, how-to, minutes, art]
export const GUIDES = {
  Cramps: { img: px(PX.cramps), pos: '50% 38%', alt: 'Woman at home holding her lower belly through cramps', why: 'Warmth, movement and anti-inflammatories ease the squeezing of the uterine muscle.', tint: TINT.pink, src: [NHS_PAIN, ACOG_DYS, MAYO_CR], steps: [
    ['heat', 'Warmth on your lower belly', 'Place a heat pad or hot-water bottle wrapped in a cloth just below your belly button. Warm, never hot. Keep it on for 15–20 minutes while you do the next steps.', 3, 'heatBelly'],
    ['child', 'Child’s pose', 'Kneel, big toes together, knees wide. Sit back to your heels, reach your arms forward and rest your forehead down. Hold for 5–8 slow breaths, rest, then repeat twice.', 2, 'childPose'],
    ['knees', 'Knees-to-chest', 'Lie on your back and hug both knees in. Rock slowly side to side for 30 seconds. Rest, then repeat 3 times.', 2, 'kneesChest'],
    ['catcow', 'Cat–cow', 'On hands and knees: breathe in, let your belly drop and look up; breathe out, round your back and tuck your chin. 8–10 slow rounds.', 2, 'catCow'],
    ['massage', 'Clockwise belly massage', 'Lie back. With flat fingertips and a little oil, make slow circles clockwise around your belly button, spiralling out to your lower belly. 2–3 minutes, gentle pressure.', 3, 'massageCw'],
    ['nsaid', 'Pain relief, the smart way', NSAID, 1, 'nsaid'],
    ['tea', 'Warm drink and water', 'Sip warm water or ginger tea. Ginger has been shown to ease period pain for some people. Keep drinking water through the day.', 2, 'gingerTea']],
    flags: ['Pain that pain relief and warmth don’t touch, or that stops your day', 'Pain that gets worse each cycle, or pain during sex', 'Fever, or pain with unusual discharge'] },
  'Lower back': { img: px(PX.back), pos: '50% 68%', alt: 'Woman pressing her hands into her aching lower back', why: 'Period prostaglandins can tighten your low back. Warmth and slow, supported movement help it release.', tint: TINT.lav, src: [NHS_PAIN, ACOG_DYS, MAYO_CR], steps: [
    ['heat', 'Warm your low back', 'Sit back against a wrapped heat pad placed across your lower back, at belt height. Keep it there 15–20 minutes, warm but comfortable.', 3, 'heatBack'],
    ['tilt', 'Pelvic tilts', 'Lie on your back, knees bent, feet flat. Breathing out, gently press your low back into the floor; breathing in, release. 10 slow tilts.', 3, 'pelvicTilt'],
    ['twist', 'Lying twist', 'Arms out wide. Let both knees fall to one side onto a pillow. Hold for 5 breaths, then switch sides. Repeat twice each way.', 3, 'supineTwist'],
    ['reach', 'Side-reach child’s pose', 'From child’s pose, walk both hands to the right and breathe into your left side for 5 breaths. Then walk them to the left.', 3, 'sideReach'],
    ['walk', 'Easy walk', 'A gentle 5–10 minute walk keeps your back moving and can lift your mood. Slow is perfect.', 2, 'backWalk'],
    ['sleep', 'Rest on your side', 'Lie on your side with a pillow between your knees to keep your hips level. Pain relief can help too: take it with food and follow the label.', 1, 'sideSleep']],
    flags: ['Back pain with fever, or burning when you wee', 'Numbness or weakness in your legs', 'Back pain that continues outside your period'] },
  Fatigue: { img: px(PX.tired), pos: '50% 40%', alt: 'Tired woman resting on a sofa', why: 'Blood loss, low iron and shifting hormones can drain you. Fuel, light and rest help.', tint: TINT.sand, src: [['NHS iron', 'https://www.nhs.uk/conditions/iron-deficiency-anaemia/'], NHS_PMS, MAYO_PMS], steps: [
    ['snack', 'Water and an iron-rich snack', 'A glass of water plus beans, lentils, nuts, leafy greens or eggs. Add vitamin C (an orange or peppers) to help you absorb the iron.', 2, 'ironSnack'],
    ['light', 'Get some daylight', 'Open a window or step outside for a few minutes. Daylight helps your body clock and alertness.', 3, 'daylight'],
    ['legs', 'Legs up the wall', 'Lie on your back, bottom near a wall, and rest your legs up it. Arms soft by your sides. Stay 3–5 minutes.', 5, 'legsUp'],
    ['breath', 'Slow breathing', 'Sit tall, breathe in for 4 and out for 6. Ten rounds calm your nervous system.', 3, 'slowBreath'],
    ['nap', 'A short rest, not a long nap', 'If you can, rest for up to 20 minutes. Longer naps can leave you groggy. Aim for a regular bedtime tonight.', 2, 'nap']],
    flags: ['Tiredness with breathlessness, a racing heart or pale skin (possible anaemia)', 'Exhaustion that doesn’t lift after your period', 'Heavy periods every month'] },
  Bloating: { img: px(PX.bloat), pos: '50% 45%', alt: 'Woman sitting on her bed with her hands on her belly', why: 'Hormones make you hold on to water and slow digestion. Less salt, warm drinks and movement help.', tint: TINT.sage, src: [NHS_PMS, MAYO_PMS, ['NHS bloating', 'https://www.nhs.uk/conditions/bloating/']], steps: [
    ['salt', 'Go easy on salt, keep drinking', 'Choose fresh food over salty snacks today and keep sipping water. It sounds backwards, but water helps your body let go of extra fluid.', 2, 'lessSalt'],
    ['mint', 'Peppermint tea', 'A warm cup of peppermint tea can relax your gut and ease trapped wind. Sip slowly.', 2, 'peppermint'],
    ['ilu', 'I-L-U belly massage', 'Stroke down your left side (I), across under your ribs and down the left (L), then up the right, across and down the left (U). Follow your gut’s direction. 2–3 minutes.', 3, 'iluMassage'],
    ['walk', 'Gentle walk', 'A 10-minute stroll gets things moving. Swing your arms and breathe easy.', 4, 'gentleWalk'],
    ['wind', 'Wind-relieving pose', 'Lie on your back, hug your right knee to your chest for 5 breaths, then your left. Repeat twice.', 2, 'windRelief'],
    ['twist', 'Seated twist', 'Sit tall, cross one knee over the other and gently turn towards it. 5 breaths each side.', 1, 'seatedTwist'],
    ['left', 'Rest on your left side', 'Lying on your left side with knees bent can be the comfiest position for a bloated tummy.', 1, 'leftSide']],
    flags: ['Bloating most days for 3 weeks or more', 'Bloating with weight loss, blood in your poo or feeling full quickly', 'Swelling that doesn’t ease after your period'] },
  Headache: { why: 'Falling estrogen before your period can trigger headaches. Water, cold and calm help.', tint: TINT.lav, src: [['NHS headaches', 'https://www.nhs.uk/conditions/headaches/'], ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/chronic-daily-headaches/in-depth/headaches/art-20046729'], NHS_PMS], steps: [
    ['water', 'Drink a big glass of water', 'Dehydration makes headaches worse. Drink a full glass now, then sip through the day.', 2, 'water'],
    ['cold', 'Cold on your forehead', 'Rest with a cold pack or cool flannel wrapped in a cloth on your forehead or the back of your neck. 10–15 minutes.', 5, 'coldForehead'],
    ['dark', 'Dim the lights, rest your eyes', 'Lie down in a quiet, darker room and put your phone away for a while.', 3, 'darkRoom'],
    ['neck', 'Gentle neck release', 'Drop your right ear to your right shoulder for 3 breaths, then the left. Roll your shoulders back 5 times.', 3, 'neckRoll'],
    ['meds', 'Pain relief early', 'Ibuprofen or paracetamol work best taken early. Follow the label, and avoid taking pain relief on more than 10–15 days a month, as that can cause more headaches.', 2, 'headPain']],
    flags: ['A sudden, severe “worst ever” headache: call emergency services', 'Headache with fever, stiff neck, rash, confusion or weakness', 'Migraines with aura if you take the combined pill'] },
  'Low mood': { why: 'Hormone dips can bring low or anxious days. Small kind actions really do help.', tint: TINT.pink, src: [NHS_PMS, MAYO_PMS, ['NHS PMDD', 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/']], steps: [
    ['name', 'Name what you feel', 'Write down three words for how you feel and one thing you need. Naming it softens it.', 3, 'journal'],
    ['breath', 'Hand-on-heart breathing', 'One hand on your heart. Breathe in for 4 and out for 6, for 10 rounds.', 3, 'moodBreath'],
    ['walk', 'Step outside', 'A 10-minute walk in daylight or greenery is one of the best natural mood lifts.', 5, 'outsideWalk'],
    ['reach', 'Reach out to someone', 'Send a message to someone who makes you feel safe. You don’t need to explain everything.', 2, 'textFriend'],
    ['soft', 'Something soft for tonight', 'A warm drink, a comforting meal and an early night. Go easy on alcohol and caffeine today.', 2, 'comfort']],
    flags: ['Feelings so strong they affect work, school or relationships each month (possible PMDD)', 'Low mood that lasts beyond your period', 'Thoughts of harming yourself: please call emergency services or a crisis line now'] },
  Nausea: { why: 'Prostaglandins can upset your stomach. Ginger, fresh air and small bites help.', tint: TINT.sage, src: [NHS_PAIN, ['NHS nausea', 'https://www.nhs.uk/conditions/feeling-sick-nausea/'], MAYO_CR], steps: [
    ['sip', 'Small sips of ginger', 'Sip ginger tea or cold water slowly, a little at a time, rather than big gulps.', 3, 'sips'],
    ['air', 'Fresh air', 'Sit near an open window or step outside and breathe slowly.', 3, 'freshAir'],
    ['p6', 'Wrist pressure point (P6)', 'Place 3 fingers below your wrist crease, between the two tendons. Press firmly with your thumb for 2–3 minutes on each wrist.', 3, 'p6'],
    ['bites', 'Small, plain bites', 'Try dry crackers or toast. Eat small amounts often and avoid greasy or spicy foods for now.', 3, 'crackers'],
    ['prop', 'Rest propped up', 'Rest sitting up or propped on pillows rather than lying flat, especially after eating.', 3, 'propped']],
    flags: ['Vomiting that won’t stop, or you can’t keep fluids down', 'Nausea with a missed period: take a pregnancy test', 'Severe pain on one side, fever or fainting'] },
  'Tender breasts': { why: 'Hormones before your period can make breasts swollen and sore. Support and warmth or cold help.', tint: TINT.sand, src: [['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/breast-pain/diagnosis-treatment/drc-20350428'], ['NHS breast pain', 'https://www.nhs.uk/conditions/breast-pain/'], NHS_PMS], steps: [
    ['bra', 'Wear a supportive bra', 'A soft, well-fitted bra (or a sports bra) reduces movement. Many find a soft bra at night helps too.', 2, 'bra'],
    ['compress', 'Cold or warm compress', 'Hold a cold pack wrapped in a cloth, or a warm flannel, against the sore area for 10–15 minutes. Use whichever feels better.', 5, 'chestCompress'],
    ['diet', 'Ease off caffeine and salt', 'Swap coffee for water or herbal tea for a few days. Some people find this eases tenderness.', 2, 'lessCaffeine'],
    ['open', 'Gentle chest opener', 'Clasp your hands behind your head and slowly open your elbows wide. 5 breaths, 3 times.', 3, 'chestOpen'],
    ['sleep', 'Sleep supported', 'Sleep on your side or back, hugging a pillow so your breasts are supported. Pain relief can help: follow the label.', 3, 'sleepSupport']],
    flags: ['A new lump or a change that stays after your period', 'Pain in one spot that doesn’t follow your cycle', 'Redness, heat or fever (possible infection)'] },
}

const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
export default function ReliefGuide({ sym }) {
  const g = GUIDES[sym], steps = g.steps, N = steps.length + 1, reduce = useReducedMotion()
  const [i, setI] = useState(0), [dir, setDir] = useState(1)
  const [done, setDoneAll] = useState(() => { try { return JSON.parse(localStorage.getItem('sf-relief-done') || '{}') } catch { return {} } })
  const mine = done[sym] || [], setMine = f => setDoneAll(d => { const n = { ...d, [sym]: f(d[sym] || []) }; localStorage.setItem('sf-relief-done', JSON.stringify(n)); return n })
  const [mode, setMode] = useState(null), [left, setLeft] = useState(0), [run, setRun] = useState(false) // mode: 'session' | 'step'
  useEffect(() => { setI(0); setMode(null); setRun(false) }, [sym])
  const ends = steps.reduce((a, s) => [...a, (a.at(-1) || 0) + s[3] * 60], []), TOTAL = ends.at(-1)
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft(l => { if (l <= 1) { setRun(false); try { navigator.vibrate?.(150) } catch {} return 0 } return l - 1 }), 1000); return () => clearInterval(t) }, [run])
  // session: follow the timer through the steps
  useEffect(() => { if (mode !== 'session') return; const el = TOTAL - left, s = left === 0 ? steps.length : ends.findIndex(e => el < e)
    if (s !== i && s >= 0) { if (s > 0 && s <= steps.length) setMine(m => m.includes(steps[s - 1][0]) ? m : [...m, steps[s - 1][0]]); setDir(1); setI(s) } }, [left, mode])
  const go = n => { if (n < 0 || n >= N) return; setDir(n > i ? 1 : -1); setI(n); if (mode) { setMode(null); setRun(false) } }
  const startSession = () => { setMode('session'); setLeft(TOTAL - (i < steps.length && i ? ends[i - 1] : 0)); setRun(true) }
  const startStep = () => { setMode('step'); setLeft(steps[i][3] * 60); setRun(true) }
  const flagSlide = i === steps.length, s = steps[i]
  const isDone = s && mine.includes(s[0])
  return <Card className="overflow-hidden" data-shot="protocol">
    {g.img && <div className="relative h-[120px]"><img src={g.img} alt={g.alt} style={{ objectPosition: g.pos }} decoding="async" className="absolute inset-0 w-full h-full object-cover" /></div>}
    <div className="px-4 pt-4 pb-3" style={{ background: g.tint }}>
      <div className="flex items-center justify-between gap-2"><Tag>For {sym.toLowerCase()}</Tag><Clock>15 min</Clock></div>
      <p className="text-[12px] text-plum mt-2 leading-snug">{g.why}</p>
      <div className="mt-3 rounded-2xl bg-white/80 p-2.5 flex items-center gap-2.5">
        <div className="flex-1 min-w-0"><p className="text-[20px] font-extrabold text-plum tabular-nums leading-none">{mode === 'session' ? fmt(left) : fmt(TOTAL)}</p>
          <p className="text-[11px] text-muted truncate mt-1">{mode === 'session' ? (left ? `Step ${Math.min(i + 1, steps.length)} of ${steps.length} · follow along` : 'Beautifully done, love') : '15-minute guided session'}</p></div>
        {mode === 'session' && <button onClick={() => { setMode(null); setRun(false); setI(0) }} aria-label="Reset session" className="w-11 h-11 rounded-full bg-white border border-white grid place-items-center text-plum"><RotateCcw size={16} /></button>}
        <motion.button whileTap={{ scale: .95 }} onClick={() => mode === 'session' && left ? setRun(r => !r) : startSession()} className="h-11 px-4 rounded-full bg-amethyst text-white font-bold text-sm flex items-center gap-1.5 shadow-md shadow-violet-300">
          {mode === 'session' && run ? <><Pause size={15} />Pause</> : <><Play size={15} />{mode === 'session' && left ? 'Resume' : 'Start'}</>}</motion.button>
      </div>
    </div>
    <div className="relative h-[220px] overflow-hidden" style={{ background: flagSlide ? '#FBE4EE' : '#F1ECFB' }}>
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div key={sym + i} className="absolute inset-0 grid place-items-center" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.25}
          onDragEnd={(_, { offset }) => { if (offset.x < -60) go(i + 1); else if (offset.x > 60) go(i - 1) }}
          initial={reduce ? { opacity: 0 } : { x: `${dir * 100}%`, opacity: .4 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { x: `${-dir * 100}%`, opacity: .4 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
          {flagSlide ? <div className="text-center px-6"><AlertCircle size={40} className="mx-auto text-[#C2416B]" /><p className="font-extrabold text-plum text-[18px] mt-2">When to see a doctor</p><p className="text-[12px] text-plum mt-1">Please don’t push through these. You deserve care.</p></div>
            : <div className="w-full h-full px-6 pt-9 pb-4"><StepArt k={s[4]} title={`Illustration: ${s[1]}`} /></div>}
        </motion.div>
      </AnimatePresence>
      <div className="absolute top-3 left-3"><Tag>{flagSlide ? 'Red flags' : `Step ${i + 1} of ${steps.length}`}</Tag></div>
      {s && isDone && <span role="img" className="absolute top-3 right-3 w-8 h-8 rounded-full bg-amethyst text-white grid place-items-center" aria-label="Step done"><Check size={15} /></span>}

    </div>
    <div className="p-4 pt-2" style={{ background: g.tint + '99' }}>
      <div className="flex justify-center gap-0.5 -mt-2 mb-1">{Array.from({ length: N }, (_, n) => <button key={n} onClick={() => go(n)} aria-label={n === steps.length ? 'Red flags' : `Step ${n + 1}`} className="p-1.5"><span className={`block h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-amethyst' : n < steps.length && mine.includes(steps[n][0]) ? 'w-1.5 bg-amethyst/60' : 'w-1.5 bg-plum/25'}`} /></button>)}</div>
      {flagSlide ? <><ul className="space-y-2">{g.flags.map(f => <li key={f} className="flex gap-2.5 text-[13px] text-plum leading-snug"><AlertCircle size={16} className="text-[#C2416B] shrink-0 mt-0.5" />{f}</li>)}</ul>
        <button onClick={() => document.getElementById('doctor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="mt-2 min-h-[44px] text-xs font-bold text-amethyst">See all signs in “When to see a doctor” ↓</button></>
        : <><div className="flex items-start justify-between gap-2"><h3 className="font-extrabold text-plum text-[16px] leading-tight">{s[1]}</h3><Clock>{s[3]} min</Clock></div>
          <p className="text-[13px] text-plum mt-1.5 leading-snug">{s[2]}</p>
          <button onClick={() => mode === 'step' && left ? setRun(r => !r) : startStep()} className="mt-2 min-h-[44px] px-3 rounded-full bg-white/80 border border-white text-plum text-xs font-bold flex items-center gap-1.5">
            <Timer size={14} className="text-amethyst" />{mode === 'step' ? `${fmt(left)} · ${run ? 'Pause' : left ? 'Resume' : 'Again'}` : `Time this step (${s[3]} min)`}</button></>}
      <div className="flex items-center gap-2 mt-3">
        <button onClick={() => go(i - 1)} disabled={!i} aria-label="Previous step" className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronLeft size={18} /></button>
        {flagSlide ? <PrimaryButton onClick={() => { setMine(() => []); go(0) }} className="flex-1">Start again</PrimaryButton>
          : <PrimaryButton onClick={() => { setMine(m => m.includes(s[0]) ? m.filter(x => x !== s[0]) : [...m, s[0]]); if (!isDone) go(i + 1) }} className={`flex-1 flex items-center justify-center gap-2 ${isDone ? '!bg-[#D7F2E1] !text-plum !shadow-none' : ''}`}>{isDone ? <><Check size={16} />Done</> : 'Mark as done'}</PrimaryButton>}
        <button onClick={() => go(i + 1)} disabled={i === N - 1} aria-label="Next step" className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronRight size={18} /></button>
      </div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted mt-3"><BookOpen size={12} />Sources:{g.src.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener" className="font-bold text-amethyst underline min-h-[24px] inline-flex items-center">{n}</a>)}</p>
    </div>
  </Card>
}
