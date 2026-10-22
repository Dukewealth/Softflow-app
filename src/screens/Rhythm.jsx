import { tx, LOCALE } from '../i18n.js'
import { useMemo, useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, GraduationCap, History } from 'lucide-react'
import { PHASES, RHYTHM_HERO } from '../data'
import { memo } from 'react'
import { useSvgId, Card, SectionHeader, PhotoCard, StatTile, Disclosure, LazyMount, Tag, TINT, stagger, rise, Segmented, Pane, EntryCard } from '../components/ui'
import { useJourney, JourneyPanel, AcademyCards, BadgeGrid, JourneyToast, LESSON_COUNT, BADGE_COUNT } from '../components/OvulationJourney'
import SoftSheet from '../components/SoftSheet'
import { useName, useCycle, addDays, fmt, parseKey } from '../cycle'
import { phaseIndex } from '../predict.js'
import PredictionCard from '../components/PredictionCard'
import { LogActions, LogsList, CycleCalendarCard } from '../components/LogSheets'
const hist6 = cy => cy.lens.length ? cy.lens.slice(-6).map((v, k, a) => [fmt(parseKey(cy.periods[cy.periods.length - a.length - 1 + k].start), { month: 'short' }), v]) : [['May', 29], ['Jun', 27], ['Jul', 28], ['Aug', 30], ['Sep', 28], ['Oct', 28]]

// cycle length & ovulation day come from the cycle store (set at the top of Rhythm's render; one screen uses them)
let CYCLE = 28, OV = 16, PL = 5, DAYS = Array.from({ length: 28 }, (_, i) => i + 1)
const setShape = (len, ov, pl = 5) => { PL = pl; if (len !== CYCLE || ov !== OV) { CYCLE = len; OV = ov; DAYS = Array.from({ length: len }, (_, i) => i + 1) } }
const range = i => [[1, PL], [PL + 1, OV - 2], [OV - 1, OV + 2], [OV + 3, CYCLE]][i]
const phaseOf = d => phaseIndex(d, OV, PL) // shared with every screen and the notifier
// realistic per-day chance of pregnancy (peaks ~30% the day before ovulation)
const chance = d => { const k = d - (OV - 1); return Math.max(.01, .3 * Math.exp(-(k * k) / 3.2)) }
const estrogen = d => .15 + .8 * Math.exp(-((d - OV + 1) ** 2) / 10) + .35 * Math.exp(-((d - OV - 7) ** 2) / 14)
const progest = d => .08 + .85 * Math.exp(-((d - OV - 7) ** 2) / 16)
const smooth = pts => { let s = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) { const [p0, p1, p2, p3] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]]
    s += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}` }
  return s }
const WD = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' })

const Wheel = memo(function Wheel({ sel, setSel }) {
  const S = 232, c = S / 2, R = 82, ref = useRef(null), drag = useRef(false)
  const ang = d => ((d - .5) / CYCLE) * 2 * Math.PI - Math.PI / 2
  const arc = (a, b) => { const a0 = ang(a - .5) + .03, a1 = ang(b + .5) - .03
    return `M${c + R * Math.cos(a0)},${c + R * Math.sin(a0)} A${R},${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${c + R * Math.cos(a1)},${c + R * Math.sin(a1)}` }
  const pick = e => { const r = ref.current.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2
    let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; setSel(Math.min(CYCLE, Math.floor(a / (2 * Math.PI) * CYCLE) + 1)) }
  const ph = PHASES[phaseOf(sel)], mx = c + R * Math.cos(ang(sel)), my = c + R * Math.sin(ang(sel))
  return <div className="relative w-[232px] h-[232px] touch-none select-none" role="slider" aria-label={tx("Cycle day")} aria-valuemin={1} aria-valuemax={CYCLE} aria-valuenow={sel} tabIndex={0}
    onKeyDown={e => { if (e.key === 'ArrowRight') setSel(sel % CYCLE + 1); if (e.key === 'ArrowLeft') setSel(sel === 1 ? CYCLE : sel - 1) }}>
    <svg ref={ref} viewBox={`0 0 ${S} ${S}`} className="w-full h-full cursor-pointer"
      onPointerDown={e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); pick(e) }} onPointerMove={e => drag.current && pick(e)} onPointerUp={() => (drag.current = false)}>
      
      <circle cx={c} cy={c} r={R + 15} fill="rgba(255,255,255,.55)" />
      <circle cx={c} cy={c} r={R - 18} fill="rgba(255,255,255,.85)" />
      {PHASES.map((p, i) => <motion.path key={p.name} d={arc(...range(i))} stroke={p.arc} strokeWidth={phaseOf(sel) === i ? 20 : 15} strokeLinecap="round" fill="none"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .9, delay: i * .12 }} />)}
      {DAYS.map(d => { const a = ang(d), r2 = R + 24; return d % 7 === 0 || d === 1 ? <text key={d} x={c + r2 * Math.cos(a)} y={c + r2 * Math.sin(a) + 3} fontSize="9" textAnchor="middle" fill="#6E6A7C">{d}</text> : null })}
      <motion.g initial={{ x: mx, y: my }} animate={{ x: mx, y: my }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}>
        <circle r="17" fill={ph.arc} opacity=".35" /><circle r="14" fill={ph.arc} opacity=".5" /><circle r="11" fill="#fff" stroke="#8B5CF6" strokeWidth="3.5" />
      </motion.g>
    </svg>
    <div className="absolute inset-0 grid place-items-center pointer-events-none text-center">
      <AnimatePresence mode="wait"><motion.div key={ph.name + (sel === 14)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .2 }}>
        <p className="text-[11px] font-bold text-muted">{ph.emoji} {ph.season}</p>
        <p className="text-[34px] font-extrabold text-plum leading-none mt-1 tabular-nums">{tx("Day {0}", [sel])}</p>
        <p className="text-[11px] text-muted mt-1">{tx("{0} phase", [tx(ph.name)])}</p>
      </motion.div></AnimatePresence>
    </div>
  </div>
})

function MiniHormones({ from, to }) {
  const W = 96, H = 34, X = d => (d - 1) / (CYCLE - 1) * W, Y = v => H - 3 - v * (H - 8)
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-label={tx("Hormone curve")}>
    <rect x={X(from) - 2} y="0" width={X(to) - X(from) + 4} height={H} rx="6" fill="#fff" opacity=".7" />
    <path d={smooth(DAYS.map(d => [X(d), Y(estrogen(d))]))} stroke="#F4A6C0" strokeWidth="2" fill="none" />
    <path d={smooth(DAYS.map(d => [X(d), Y(progest(d))]))} stroke="#8B5CF6" strokeWidth="2" fill="none" strokeDasharray="3 3" />
  </svg>
}

function SeasonCard({ p, i, here, onPick }) {
  const [a, b] = range(i)
  return <PhotoCard onClick={onPick} whileTap={{ scale: .985 }} data-season={p.name} role="button" tabIndex={0} img={p.img} alt={tx("Smiling woman — {0}", [p.season])} tint={p.color}
    tag={tx("Day {0}–{1}", [a, b])} meta={tx("~{0} days", [b - a + 1])} title={`${p.emoji} ${p.season}`} className={`cursor-pointer ${here ? 'ring-2 ring-amethyst' : ''}`}
    badge={here && <span className="text-[10px] font-bold text-white bg-amethyst px-2.5 py-1 rounded-full flex items-center gap-1"><Heart size={10} className="fill-white" />{tx("You’re here")}</span>}>
    <div className="flex items-center justify-between gap-2 mt-0.5"><p className="text-[12px] text-muted">{tx("{0} phase", [tx(p.name)])}</p><MiniHormones from={a} to={b} /></div>
    <p className="text-[12px] text-plum/75 leading-snug mt-1">{p.hormones}</p>
    <div className="grid grid-cols-2 gap-1.5 mt-3">{p.feel.map(([k, v]) => <div key={k} className="rounded-2xl bg-white/70 px-2.5 py-1.5"><p className="text-[10px] text-muted font-semibold">{k}</p><p className="text-[12px] font-bold text-plum leading-tight">{v}</p></div>)}</div>
    <ul className="mt-3 space-y-1.5">{p.tips.map(([k, v]) => <li key={k} className="text-[12px] text-plum/75 leading-snug flex gap-2"><span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-amethyst" /><span><b className="text-plum">{k}:</b> {v}</span></li>)}</ul>
  </PhotoCard>
}

export default function Rhythm({ active }) {
  const { c: cy } = useCycle(); setShape(cy.len, Math.min(cy.len - 3, Math.max(8, cy.ov)), cy.periodLen); const name = useName(); const fwId = useSvgId('fw')
  const today = useMemo(() => new Date(), []), start = cy.start
  const dateOf = n => addDays(start, n - 1)
  const [sel, setSelRaw] = useState(cy.day);
  useEffect(() => { setSelRaw(cy.day) }, [cy.day, cy.len, cy.start.getTime()]); const setSel = useCallback(v => setSelRaw(v), []); const [view, setView] = useState('calendar'); const [sheet, setSheet] = useState(null); const j = useJourney(cy.ov)
  const ribbon = useRef(null), seasons = useRef(null)
  useEffect(() => { const r = ribbon.current, b = r?.querySelector(`[data-d="${sel}"]`); if (r && b && r.offsetParent) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }) }, [sel])
  useEffect(() => { const el = seasons.current?.querySelector(`[data-season="${PHASES[phaseOf(sel)].name}"]`); if (el && seasons.current) seasons.current.scrollTo({ left: el.offsetLeft - seasons.current.offsetLeft - 16, behavior: 'smooth' }) }, [phaseOf(sel)])
  const ph = PHASES[phaseOf(sel)], p = chance(sel), toPeriod = CYCLE + 1 - sel, isToday = sel === cy.day
  const level = p > .15 ? [tx("Higher"), tx("Your fertile window is open")] : p > .05 ? [tx("Some"), tx("Near your fertile window")] : [tx("Lower"), tx("Outside your fertile window")]
  // gauge
  const G = 64, gC = Math.PI * G, frac = Math.min(1, p / .3)
  const W = 320, H = 120, X = d => (d - 1) / (CYCLE - 1) * W, Y = v => H - 14 - v / .32 * (H - 30)
  const curve = smooth(DAYS.map(d => [X(d), Y(chance(d))]))
  return (<motion.div variants={stagger} initial="hidden" animate="show">
    <header><p className="text-xs text-muted">{today.toLocaleDateString(LOCALE, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("Your cycle, {0}", [name])}</h1>
      <div className="flex items-center justify-between gap-2"><p className="text-sm text-muted">{tx("Every season of you is beautiful.")}</p>
        <motion.button whileTap={{ scale: .94 }} onClick={() => setSheet('badges')} aria-haspopup="dialog" className="shrink-0 h-11 px-3.5 rounded-full glass text-[12px] font-bold text-plum flex items-center gap-1"><span aria-hidden>🌸</span> {j.badges.length}/{BADGE_COUNT}<span className="sr-only">{" "}{tx("badges collected, open your badge shelf")}</span></motion.button></div></header>

    <motion.div variants={rise} ref={ribbon} className="flex gap-2 overflow-x-auto no-scrollbar mt-4 -mx-4 px-4 py-1">
      {DAYS.map(n => { const on = n === sel, c = PHASES[phaseOf(n)], dt = dateOf(n)
        return <button key={n} data-d={n} onClick={() => setSel(n)} className={`relative shrink-0 w-[48px] h-[64px] rounded-2xl flex flex-col items-center justify-center gap-0.5 ${on ? 'text-white' : 'glass text-plum'}`}>
          {on && <motion.span layoutId="dateSel" className="absolute inset-0 bg-amethyst rounded-2xl shadow-md shadow-violet-300" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
          <span className={`relative text-[10px] ${on ? 'text-white' : 'text-muted'}`}>{WD.format(dt)}</span>
          <span className="relative text-[15px] font-bold">{dt.getDate()}</span>
          <span className="relative w-1.5 h-1.5 rounded-full" style={{ background: on ? '#fff' : c.arc }} /></button> })}
    </motion.div>

    <Card className="relative mt-4 overflow-hidden h-[292px]">
      <img decoding="async" src={RHYTHM_HERO} alt={tx("Smiling woman relaxing")} className="absolute right-0 top-0 h-full w-[46%] object-cover object-top [mask-image:linear-gradient(to_right,transparent,black_35%)]" />
      <Tag className="absolute left-4 top-4">{tx("Day {0}–{1} · {2}", [range(phaseOf(sel))[0], range(phaseOf(sel))[1], ph.season])}</Tag>
      <div className="absolute left-1 top-[34px]"><Wheel sel={sel} setSel={setSel} /></div>
      <AnimatePresence mode="wait"><motion.p key={ph.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute right-3 bottom-3 max-w-[44%] text-[12px] font-bold text-plum bg-white/85 rounded-2xl px-3 py-2 leading-snug">{ph.line}</motion.p></AnimatePresence>
      <p className="absolute left-4 bottom-3 text-[10px] text-muted">{tx("Drag the ring to explore")}</p>
    </Card>
    <PredictionCard className="mt-3" />
    <LogActions className="mt-3" />

    <SectionHeader title={tx("Explore your cycle")} sub={view === 'calendar' ? tx("Tap any day for details, swipe for other months.") : tx("Following Day {0}. Drag the ring or tap a date above.", [sel])} />
    <Segmented label={tx("Explore your cycle")} group="explore" tabs={[['calendar', tx("Calendar")], ['seasons', tx("Seasons")], ['fertile', tx("Fertile")], ['journey', tx("Journey")]]} value={view} onChange={setView} />
    <div className="mt-3"><Pane group="explore" k={view}>
      {view === 'calendar' && <CycleCalendarCard />}
      {view === 'seasons' && <>
    <div ref={el => { seasons.current = el; if (el && !el.dataset.init) { el.dataset.init = 1; const c = el.querySelector(`[data-season="${PHASES[phaseOf(sel)].name}"]`); if (c) el.scrollLeft = c.offsetLeft - el.offsetLeft - 16 } }} className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 pt-1 pb-2 tab:grid tab:grid-cols-2 tab:overflow-visible tab:mx-0 tab:px-0 tab:[&>*]:w-auto">
      {PHASES.map((p2, i) => <SeasonCard key={p2.name} i={i} p={p2} here={phaseOf(sel) === i} onPick={() => { const [a, b] = range(i); setSel(a + Math.floor((b - a) / 2)) }} />)}
    </div>
    <div className="flex items-center gap-4 text-[11px] text-muted px-1 mt-1"><span className="flex items-center gap-1.5"><span className="w-4 h-[2px] bg-[#F4A6C0]" />{tx("Estrogen")}</span><span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-amethyst" />{tx("Progesterone")}</span></div>
      </>}
      {view === 'fertile' && <>
    <motion.div variants={stagger} className="grid grid-cols-2 gap-2">
      <StatTile tint={TINT.pink} className="h-[132px] items-start" value={level[0]} label={tx("chance of pregnancy {0} · {1}", [isToday ? tx("today") : tx("on Day {0}", [sel]), level[1].toLowerCase()])}
        visual={<svg width="96" height="54" viewBox="0 0 140 78" className="-mt-1"><path d="M6 72 A64 64 0 0 1 134 72" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" />
          <motion.path d="M6 72 A64 64 0 0 1 134 72" stroke="#C2416B" strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={gC} initial={false} animate={{ strokeDashoffset: gC * (1 - frac) }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} /></svg>} />
      <StatTile tint={TINT.lav} className="h-[132px]" value={cy.late && isToday ? tx("{0} days late", [cy.late]) : tx(toPeriod === 1 ? "{0} day" : "{0} days", [toPeriod])} label={tx("{0} · around {1}", [isToday ? tx('until your period') : tx("from Day {0}", [sel]), fmt(cy.nextPeriod)])}
        visual={<div className="grid grid-cols-7 gap-1 w-full">{DAYS.map(d => <span key={d} className="h-2 rounded-full" style={{ background: d <= sel ? '#8B5CF6' : '#fff', opacity: d <= sel ? .35 + .65 * (d / sel) : 1 }} />)}</div>} />
    </motion.div>
        <div className="mt-2">
    <Card className="p-4">
      <svg viewBox={`-6 0 ${W + 12} ${H + 16}`} className="w-full" role="img" aria-label={tx("Chance of pregnancy across your cycle")}>
        <defs><linearGradient id={fwId} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F4A6C0" stopOpacity=".45" /><stop offset="1" stopColor="#C4B5FD" stopOpacity="0" /></linearGradient></defs>
        <rect x={X(cy.fertile[0])} y="2" width={X(cy.fertile[1]) - X(cy.fertile[0])} height={H - 14} rx="14" fill="#E4D8FF" opacity=".7" />
        <text x={(X(cy.fertile[0]) + X(cy.fertile[1])) / 2} y="15" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6633D1">{tx("fertile window")}</text>
        <path d={`${curve} L${W},${H - 14} L0,${H - 14} Z`} fill={`url(#${fwId})`} />
        <motion.path d={curve} fill="none" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1 }} />
        <text x={X(OV)} y={Y(chance(OV)) - 8} textAnchor="middle" fontSize="12">🌼</text>
        <motion.circle r="6" fill="#fff" stroke="#8B5CF6" strokeWidth="3" initial={false} animate={{ cx: X(sel), cy: Y(chance(sel)) }} transition={{ type: 'spring', stiffness: 260, damping: 26 }} />
        {[...new Set([1, 7, OV, 21, CYCLE])].sort((a, b) => a - b).filter((d, k, a) => !k || d - a[k - 1] > 3 || d === OV).map(d => <text key={d} x={X(d)} y={H + 10} fontSize="10" textAnchor="middle" fill="#6E6A7C">{tx("Day {0}", [d])}</text>)}
      </svg>
      <p className="text-[12px] text-muted mt-2 leading-relaxed">{tx("The few days before and including ovulation (🌼, {0} Day {1}) are when pregnancy is most likely. Even on the best day the chance per cycle is about 1 in 3 — and every body is different.", [cy.ovConfirmed ? tx('logged') : tx('estimated'), OV])}</p>
    </Card>
        </div>
      </>}
      {view === 'journey' && <JourneyPanel j={j} sel={sel} ov={OV} len={CYCLE} />}
    </Pane></div>

    <SectionHeader title={tx("Learn & look back")} />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
      <EntryCard tint={TINT.pink} icon={<GraduationCap size={22} className="text-amethyst" />} title={tx("Learn about ovulation")} sub={tx("5 one-minute lessons with a tiny quiz · {0}/{1} learned", [j.learned, LESSON_COUNT])} onClick={() => setSheet('academy')} />
      <EntryCard tint={TINT.sage} icon={<History size={22} className="text-amethyst" />} title={tx("History & logs")} sub={cy.lens.length ? tx("Your last {0} cycle{1} · avg {2} days · edit any entry", [Math.min(6, cy.lens.length), cy.lens.length > 1 ? 's' : '', cy.len]) : tx("Sample cycles until you log · edit any entry")} onClick={() => setSheet('history')} />
    </div>

    <Card className="mt-3 p-4" style={{ background: TINT.sage + 'B3' }}>
      <p className="text-[13px] font-bold text-plum">{tx("Every body has its own rhythm 💚")}</p>
      <p className="text-[12px] text-plum/75 mt-1 leading-relaxed">{tx("Cycles anywhere from 21 to 35 days are normal, and yours may shift with stress, sleep, travel or age. These are gentle estimates that learn from your own logs — not a form of contraception and not medical advice. If something feels off, your doctor is always there for you.")}</p>
    </Card>

    <SoftSheet open={sheet === 'academy'} onClose={() => setSheet(null)} title={tx("Ovulation Academy")} sub={tx("{0} of {1} learned · swipe through the lessons", [j.learned, LESSON_COUNT])}><AcademyCards j={j} /></SoftSheet>
    <SoftSheet open={sheet === 'badges'} onClose={() => setSheet(null)} title={tx("Your badge shelf")} sub={tx("{0} of {1} collected · learn, log and guess to bloom more", [j.badges.length, BADGE_COUNT])}><BadgeGrid j={j} /></SoftSheet>
    <SoftSheet open={sheet === 'history'} onClose={() => setSheet(null)} title={tx("History & logs")} sub={tx("Your cycles and every entry, all in one place")}>
      <p className="text-sm font-bold text-plum mt-1 mb-2">{cy.lens.length ? tx("Your last {0} cycle{1} · avg {2} days", [Math.min(6, cy.lens.length), cy.lens.length > 1 ? 's' : '', cy.len]) : tx("Sample cycles · log periods to see yours")}</p>
      <Card className="pt-4">
      <div className="relative flex items-end justify-between gap-2.5 h-[130px] px-4 pb-4">
        {hist6(cy).map(([m, v], k, arr) => <div key={m} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
          <span className="text-[10px] font-bold text-plum">{v}</span>
          <motion.div initial={{ height: 0 }} animate={{ height: `${(v - 20) / 12 * 100}%` }} transition={{ delay: k * .05 }} className={`w-full rounded-full ${k === arr.length - 1 ? 'bg-amethyst' : 'bg-lav'}`} />
          <span className="text-[10px] text-muted">{m}</span></div>)}
      </div>
      </Card>
      <div className="mt-3"><LogsList /></div>
    </SoftSheet>
    <JourneyToast j={j} />
  </motion.div>)
}
