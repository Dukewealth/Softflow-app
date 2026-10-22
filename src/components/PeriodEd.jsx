import { lessonLine } from '../voiceText.js'
import { tx } from '../i18n.js'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, BookOpen, RotateCw, Check } from 'lucide-react'
import { Card, SectionHeader, Tag, Chip, TINT, MoreButton, VoiceToggle, TapToHear, AutoToggle } from './ui'
import { useAutoFlow } from '../useAutoFlow.js'
import { px, PX } from '../data'

// Period education. Sources: NHS, ACOG, WHO, Mayo Clinic, FDA (see CREDITS.md)
export const L = [
  { k: 'body', short: tx("Your body"), t: tx("What happens during your period"), img: '/images/cycle-diagram.webp', contain: true, alt: tx("Diagram of hormone levels, the ovary and the uterine lining across a 28-day cycle"), tint: TINT.lav,
    b: [tx("Each cycle, estrogen thickens the lining of your uterus, getting it ready for a possible pregnancy."), tx("After ovulation, progesterone keeps the lining in place. If no egg is fertilised, both hormones fall."), tx("That drop lets the lining shed. Your period is blood and tissue leaving through the vagina, usually for 2–7 days."), tx("Prostaglandins make the uterus squeeze to release the lining. Those squeezes are what you feel as cramps.")],
    src: [['ACOG', 'https://www.acog.org/womens-health/faqs/your-changing-body-puberty-in-girls'], ['NHS', 'https://www.nhs.uk/conditions/periods/']] },
  { k: 'normal', short: tx("What’s normal"), t: tx("Normal flow, length, colour and clots"), img: px(PX.pTrack), alt: tx("Woman writing in a journal in a cosy chair"), tint: TINT.sage,
    b: [tx("Cycles are usually 21–35 days from day 1 to day 1. A few days of change from month to month is normal."), tx("Bleeding usually lasts 2–7 days. Most people lose about 20–90 ml in total, just a few tablespoons."), tx("Bright red to dark brown is normal. Brown is often older blood at the start or end of a period."), tx("Small clots are normal on heavier days. Clots bigger than about 2.5 cm (a large coin) are worth mentioning to a doctor.")],
    src: [['NHS', 'https://www.nhs.uk/conditions/periods/'], [tx("NHS heavy periods"), 'https://www.nhs.uk/conditions/heavy-periods/']] },
  { k: 'products', short: tx("Products"), t: tx("Period products and safe use"), img: px(PX.pProducts), alt: tx("A pad, a tampon and a menstrual cup on a pink background"), tint: TINT.pink,
    b: [tx("Pads: change every 3–4 hours, or sooner when they feel full."), tx("Tampons: use the lowest absorbency you need, change every 4–8 hours and never leave one in for more than 8."), tx("Cups: empty and rinse at least every 12 hours, wash your hands first and sterilise the cup between periods."), tx("Period underwear: change about every 12 hours or as the label says, then rinse in cold water."), tx("Toxic shock syndrome is rare but serious. Sudden high fever, rash, vomiting or dizziness while using a tampon or cup means remove it and get urgent care.")],
    src: [['FDA', 'https://www.fda.gov/medical-devices/products-and-medical-procedures/menstrual-tampons-and-pads'], [tx("NHS TSS"), 'https://www.nhs.uk/conditions/toxic-shock-syndrome/']] },
  { k: 'hygiene', short: tx("Hygiene"), t: tx("Hygiene and vulvar care"), img: px(PX.pHygiene), alt: tx("Smiling woman with a towel on her hair after a shower"), tint: TINT.sand,
    b: [tx("Your vagina cleans itself. Please don’t douche: it upsets healthy bacteria and can raise the risk of infection."), tx("Wash the vulva (the outside) once a day with warm water, or a plain unperfumed soap on the outside only."), tx("Skip scented wipes, sprays and washes. Breathable cotton underwear helps."), tx("Change your product regularly and wipe from front to back.")],
    src: [['ACOG', 'https://www.acog.org/womens-health/faqs/vaginitis'], ['NHS', 'https://www.nhs.uk/live-well/sexual-health/keeping-your-vagina-clean-and-healthy/']] },
  { k: 'food', short: tx("Food & iron"), t: tx("Nutrition and iron"), img: px(PX.pFood), alt: tx("A warm bowl of lentil and vegetable stew"), tint: TINT.sage,
    b: [tx("Periods, especially heavy ones, can lower your iron over time. Iron deficiency anaemia is very common in women worldwide."), tx("Iron-rich foods: beans, lentils, dark leafy greens, red meat, fish, eggs and fortified cereals."), tx("Pair them with vitamin C (citrus, peppers, berries) to absorb more, and keep tea and coffee away from iron-rich meals."), tx("Tiredness, breathlessness or pale skin can be signs of anaemia. A simple blood test can check.")],
    src: [['NHS', 'https://www.nhs.uk/conditions/iron-deficiency-anaemia/'], ['WHO', 'https://www.who.int/health-topics/anaemia']] },
  { k: 'move', short: tx("Movement"), t: tx("Moving on your period"), img: px(PX.pMove), alt: tx("Smiling woman jogging in a sunny park"), tint: TINT.lav,
    b: [tx("It’s safe to exercise on your period. Do what feels kind today."), tx("Gentle movement like walking, swimming, cycling or stretching can ease cramps and lift your mood."), tx("On low-energy days, a slow walk counts. Rest counts too.")],
    src: [[tx("NHS period pain"), 'https://www.nhs.uk/conditions/period-pain/']] },
  { k: 'sex', short: tx("Sex"), t: tx("Sex and pregnancy during your period"), img: px(PX.pSex), alt: tx("Smiling couple cuddling in bed"), tint: TINT.pink,
    b: [tx("Sex during your period is safe if you both want it. Orgasms may even ease cramps."), tx("You can get pregnant from sex on your period, especially with shorter cycles, because sperm can live up to 5 days."), tx("If you don’t want a pregnancy, use contraception every time. Condoms also protect against STIs.")],
    src: [['NHS', 'https://www.nhs.uk/common-health-questions/pregnancy/can-i-get-pregnant-if-i-have-sex-during-my-period/']] },
  { k: 'pms', short: tx("PMS vs PMDD"), t: tx("PMS vs PMDD"), img: px(PX.pPms), alt: tx("Woman resting her head on a friend’s lap on the sofa"), tint: TINT.sand,
    b: [tx("PMS is common: mood swings, bloating, tender breasts or tiredness in the 1–2 weeks before a period, easing once bleeding starts."), tx("PMDD is a severe form that affects about 1 in 20. Depression, anxiety or anger can feel overwhelming and get in the way of daily life."), tx("Both are real, and both can be treated. Tracking symptoms for 2–3 cycles helps your doctor see the pattern."), tx("If you ever have thoughts of harming yourself, please contact emergency services or a crisis line straight away.")],
    src: [[tx("NHS PMS"), 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/'], [tx("Mayo Clinic"), 'https://www.mayoclinic.org/diseases-conditions/premenstrual-syndrome/symptoms-causes/syc-20376780']] },
  { k: 'check', short: tx("Get checked"), t: tx("When to get checked"), img: px(PX.pDoctor), alt: tx("Woman talking with a healthcare professional in a clinic"), tint: TINT.lav,
    b: [tx("Very heavy bleeding: soaking a pad or tampon every 1–2 hours, needing to double up, or bleeding longer than 7 days."), tx("Severe pain that stops your day, or pain during sex, which can be signs of endometriosis."), tx("No period for 3 months or more when you’re not pregnant."), tx("Irregular periods with acne or extra hair growth, which can point to PCOS.")],
    src: [[tx("NHS endometriosis"), 'https://www.nhs.uk/conditions/endometriosis/'], [tx("NHS PCOS"), 'https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/'], ['ACOG', 'https://www.acog.org/womens-health/faqs/heavy-menstrual-bleeding']], doctor: true },
]
export const MYTHS = [
  [tx("You can’t get pregnant on your period."), tx("You can. Sperm can live up to 5 days, so sex late in a period can lead to pregnancy.")],
  [tx("Douching keeps you clean."), tx("Your vagina cleans itself. Douching can upset its balance and cause infections.")],
  [tx("You lose litres of blood."), tx("Usually only 20–90 ml in a whole period, about 1–5 tablespoons.")],
  [tx("Severe pain is just part of being a woman."), tx("Pain that stops your life deserves a check-up. It can be a sign of endometriosis.")],
  [tx("You shouldn’t swim on your period."), tx("Swimming is safe and can ease cramps. A tampon, cup or period swimwear works well.")],
  [tx("Period blood is dirty."), tx("It’s blood and lining from your uterus. It’s natural and nothing to be ashamed of.")],
]

function Flip({ m, f }) {
  const [on, setOn] = useState(false)
  return <motion.button whileTap={{ scale: .97 }} onClick={() => setOn(!on)} aria-pressed={on} className="relative h-[150px] [perspective:800px] text-left">
    <motion.div className="absolute inset-0 [transform-style:preserve-3d]" animate={{ rotateY: on ? 180 : 0 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }}>
      <div className="absolute inset-0 rounded-3xl p-3.5 flex flex-col [backface-visibility:hidden] border border-white/70 shadow-sm" style={{ background: TINT.pink }}>
        <span className="text-[10px] font-extrabold tracking-wider text-[#B0305A] uppercase">{tx("Myth")}</span><p className="text-[13px] font-bold text-plum leading-snug mt-1">{m}</p>
        <span className="mt-auto text-[11px] font-semibold text-muted flex items-center gap-1"><RotateCw size={12} />{tx("Tap to flip")}</span></div>
      <div className="absolute inset-0 rounded-3xl p-3.5 flex flex-col [backface-visibility:hidden] [transform:rotateY(180deg)] border border-white/70 shadow-sm" style={{ background: TINT.sage }}>
        <span className="text-[10px] font-extrabold tracking-wider text-[#166534] uppercase flex items-center gap-1"><Check size={12} />{tx("Fact")}</span><p className="text-[12px] text-plum leading-snug mt-1">{f}</p></div>
    </motion.div>
  </motion.button>
}

export default function PeriodEd() {
  const [i, setI] = useState(0); const [dir, setDir] = useState(1); const l = L[i]; const [all, setAll] = useState(false)
  const go = n => { if (n < 0 || n >= L.length) return; setDir(n > i ? 1 : -1); setI(n) }
  // hands-free: each lesson reads itself as it appears, then the next one follows after a short pause (stops on the last)
  const [paused, setPaused] = useState(false)
  const auto = useAutoFlow({ active: true, cardKey: i, text: lessonLine(l), paused, onNext: () => { if (i < L.length - 1) go(i + 1); else setPaused(true) } })
  return <>
    <SectionHeader title={tx("Your period, explained")} sub={tx("Nine short lessons. Swipe through, or jump to what you need.")} />
    <div role="group" aria-label={tx("Period lessons")} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-3">
      {L.map((x, n) => <Chip key={x.k} group="lesson" aria-pressed={n === i} active={n === i} onClick={() => go(n)}>{x.short}</Chip>)}</div>
    <Card className="overflow-hidden" data-shot="period">
      <div className="relative h-[190px] tab:h-[260px] overflow-hidden" style={{ background: l.contain ? '#fff' : l.tint }}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div key={i} custom={dir} className="absolute inset-0" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.25}
            onDragEnd={(_, { offset }) => { if (offset.x < -60) go(i + 1); else if (offset.x > 60) go(i - 1) }}
            initial={{ x: `${dir * 100}%`, opacity: .4 }} animate={{ x: 0, opacity: 1 }} exit={{ x: `${-dir * 100}%`, opacity: .4 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
            <img src={l.img} alt={l.alt} decoding="async" loading="lazy" draggable={false} className={`absolute inset-0 w-full h-full ${l.contain ? 'object-contain p-2 bg-white' : 'object-cover object-[50%_35%]'}`} />
          </motion.div>
        </AnimatePresence>
        <Tag className="absolute left-3 top-3">{tx("Lesson {0} of {1}", [i + 1, L.length])}</Tag>
      </div>
      <div className="p-4" style={{ background: l.tint + '99' }}>
        <AnimatePresence mode="wait" initial={false}><motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }}>
          <h3 className="font-extrabold text-plum text-[17px] leading-tight">{l.t}</h3>
          <div className="flex flex-wrap items-center gap-2 mt-2"><AutoToggle paused={paused} onToggle={() => setPaused(p => !p)} /><VoiceToggle /><TapToHear show={auto.blocked && !paused} onTap={auto.hear} /></div>
          <ul className="mt-2 space-y-1.5">{l.b.map(x => <li key={x} className="flex gap-2 text-[13px] text-plum leading-snug"><span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-amethyst shrink-0" />{x}</li>)}</ul>
          {l.doctor && <button onClick={() => dispatchEvent(new Event('sf-doctor'))} className="mt-2 min-h-[44px] text-xs font-bold text-amethyst">{tx("See all signs in “When to see a doctor” ↓")}</button>}
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted"><BookOpen size={12} />{tx("Sources:")}{" "}{l.src.map(([n, u]) => <a key={u} href={u} target="_blank" rel="noopener" className="font-bold text-amethyst underline">{n}</a>)}</p>
        </motion.div></AnimatePresence>
        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => go(i - 1)} disabled={!i} aria-label={tx("Previous lesson")} className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronLeft size={18} /></button>
          <div className="flex-1 flex justify-center gap-1.5">{L.map((_, n) => <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-amethyst' : 'w-1.5 bg-plum/25'}`} />)}</div>
          <button onClick={() => go(i + 1)} disabled={i === L.length - 1} aria-label={tx("Next lesson")} className="w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30"><ChevronRight size={18} /></button>
        </div>
      </div>
    </Card>
    <SectionHeader title={tx("Myth or fact?")} sub={tx("Tap a card to flip it.")} />
    <div id="myths" className="grid grid-cols-2 gap-2.5"><AnimatePresence initial={false}>{MYTHS.slice(0, all ? MYTHS.length : 2).map(([m, f]) => <motion.div key={m} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }} className="grid"><Flip m={m} f={f} /></motion.div>)}</AnimatePresence></div>
    <MoreButton open={all} onClick={() => setAll(!all)} more={tx("See all {0} myths", [MYTHS.length])} controls="myths" />
  </>
}
