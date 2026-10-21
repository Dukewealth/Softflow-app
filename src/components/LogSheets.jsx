import { useEffect, useMemo, useRef, useState } from 'react'
import { CycleCalendar, Legend, Bloom, buzz } from './Calendar'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Check, Pencil, Trash2 } from 'lucide-react'
import { useCycle, useCycleUI, keyOf, parseKey, addDays, diffDays, fmt, SIGNS } from '../cycle'
import { useSvgId, Card, Chip, OptionPill, PrimaryButton, Disclosure, IconMark, TINT } from './ui'

// ── custom marks ──
export const DropMark = ({ level = 2, size = 22, color = '#D9467E' }) => {
  const id = useSvgId('dm'), h = [0, .3, .55, .8, 1][level]
  return <svg width={size} height={size * 1.2} viewBox="0 0 20 24" aria-hidden><defs><clipPath id={id}><path d="M10 1.5C6.5 7 3 10.5 3 15a7 7 0 0 0 14 0c0-4.5-3.5-8-7-13.5Z" /></clipPath></defs>
    <path d="M10 1.5C6.5 7 3 10.5 3 15a7 7 0 0 0 14 0c0-4.5-3.5-8-7-13.5Z" fill="#fff" stroke={color} strokeWidth="1.6" />
    <rect clipPath={`url(#${id})`} x="0" y={24 - 23 * h} width="20" height="24" fill={color} opacity=".85" /></svg>
}
export const BloomMark = ({ size = 22, color = '#8B5CF6' }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
  {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx="12" cy="6.5" rx="3.6" ry="5" fill={color} opacity=".55" transform={`rotate(${i * 72} 12 12)`} />)}<circle cx="12" cy="12" r="3" fill="#fff" stroke={color} strokeWidth="1.6" /></svg>

// ── entry points ──
export function LogActions({ className = '' }) {
  const { open } = useCycleUI(); const { c } = useCycle()
  return <div className={className}>
    <div className="grid grid-cols-2 gap-2">
      <motion.button whileTap={{ scale: .96 }} onClick={() => open('period')} className="h-12 rounded-full flex items-center justify-center gap-2 text-[13px] font-bold text-plum border border-white/70 shadow-sm" style={{ background: TINT.pink }}><DropMark level={3} size={16} />Log period</motion.button>
      <motion.button whileTap={{ scale: .96 }} onClick={() => open('ovulation')} className="h-12 rounded-full flex items-center justify-center gap-2 text-[13px] font-bold text-plum border border-white/70 shadow-sm" style={{ background: TINT.sage }}><BloomMark size={18} />Log ovulation</motion.button>
    </div>
    {c.sample && <button onClick={() => open('period')} className="block w-full text-center text-[11px] text-muted mt-2 min-h-[28px]">Log your last period for personal predictions 💜</button>}
  </div>
}

// ── building blocks ──
export function Sheet({ title, sub, onClose, children, footer }) {
  // lock the page behind, and lift the sheet above the on-screen keyboard (iOS keeps fixed elements under it)
  const [kb, setKb] = useState(0)
  useEffect(() => { const y = scrollY, b = document.body.style; Object.assign(b, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', overflow: 'hidden' })
    const vv = window.visualViewport, h = () => setKb(vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0)
    vv?.addEventListener('resize', h); vv?.addEventListener('scroll', h)
    return () => { Object.assign(b, { position: '', top: '', left: '', right: '', overflow: '' }); scrollTo(0, y); vv?.removeEventListener('resize', h); vv?.removeEventListener('scroll', h) } }, [])
  return <>
    <motion.div className="fixed inset-0 bg-plum/30 backdrop-blur-sm z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
    <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', pointerEvents: 'none' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed left-0 right-0 max-w-[430px] tab:max-w-[560px] mx-auto bg-[#F5F3F8] rounded-t-[32px] z-[100] flex flex-col shadow-[0_-10px_40px_-10px_rgba(42,36,56,.25)]" style={{ bottom: kb, maxHeight: kb ? `calc(100dvh - ${kb}px - 12px)` : '92dvh' }}>
      <div className="px-5 pt-3 pb-2"><div className="w-10 h-1.5 bg-plum/15 rounded-full mx-auto mb-3" />
        <div className="flex justify-between items-start gap-3"><div><h3 className="text-[20px] font-extrabold text-plum leading-tight">{title}</h3>{sub && <p className="text-[12px] text-muted mt-0.5">{sub}</p>}</div>
          <button onClick={onClose} aria-label="Close" className="w-11 h-11 rounded-full glass grid place-items-center text-plum shrink-0"><X size={18} /></button></div></div>
      <div className="px-5 overflow-y-auto overscroll-contain flex-1 pb-3">{children}</div>
      <div className="px-5 pt-3 border-t border-white/80 bg-[#F5F3F8] rounded-b-none" style={{ paddingBottom: kb ? 12 : 'calc(1rem + env(safe-area-inset-bottom))' }}>{footer}</div>
    </motion.div></>
}
const Hint = ({ children }) => <AnimatePresence>{children && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="text-[12px] text-plum rounded-2xl px-3 py-2 mt-2" style={{ background: TINT.lav }}>{children}</motion.p>}</AnimatePresence>
const useOnce = () => { const r = useRef(false); return fn => () => { if (r.current) return; r.current = true; fn() } } // one save per sheet, no double-fire
const Label = ({ children, hint }) => <p className="text-sm font-bold text-plum mt-4 mb-2">{children}{hint && <span className="font-normal text-muted text-[11px] ml-1.5">{hint}</span>}</p>
const FLOWS = [['Spotting', 1], ['Light', 2], ['Medium', 3], ['Heavy', 4]]
const PSYM = ['Cramps', 'Back ache', 'Bloating', 'Headache', 'Tender breasts', 'Tired', 'Moody', 'Cravings']
function PeriodSheet({ entry, onClose }) {
  const { savePeriod, c, profile } = useCycle(); const { say } = useCycleUI()
  const [f, setF] = useState(() => ({ start: keyOf(), end: null, flow: 'Medium', symptoms: [], note: '', ...entry }))
  const [hint, setHint] = useState(''); const once = useOnce(); const [picking, setPicking] = useState(entry?.end ? null : 'end')
  const pick = k => { setHint('')
    if (picking === 'end' && k >= f.start) { setF(x => ({ ...x, end: k === x.start ? null : k })); setPicking(null); if (k !== f.start) buzz(12) }
    else { setF(x => ({ ...x, start: k, end: null })); setPicking('end') } }
  const len = f.end ? diffDays(parseKey(f.end), parseKey(f.start)) + 1 : null
  const save = once(() => { savePeriod(f); buzz(15); say(entry?.id ? 'Updated, love 💜' : `Logged, ${profile.name || 'love'}. Be gentle with yourself today 💜`); onClose() })
  return <Sheet title={entry?.id ? 'Edit period' : 'Log period'} sub="Your logs make every prediction more yours." onClose={onClose}
    footer={<PrimaryButton onClick={save} className="w-full !h-14">{entry?.id ? 'Save changes' : 'Save period'}</PrimaryButton>}>
    <div className="flex items-center justify-between gap-2 mt-1">
      <p className="text-[13px] font-bold text-plum">{fmt(parseKey(f.start), { weekday: 'short', month: 'short', day: 'numeric' })}{f.end ? ` – ${fmt(parseKey(f.end), { weekday: 'short', month: 'short', day: 'numeric' })}` : ''}</p>
      <span className="text-[11px] text-muted">{picking === 'end' ? 'Tap the last day, or save' : 'Tap a day to start again'}</span></div>
    <div className="glass rounded-3xl p-2 mt-2"><CycleCalendar mode="range" start={f.start} end={f.end} onPick={pick} onFuture={() => setHint('Periods can be logged up to today. We’ll gently predict the next one for you 💜')} /></div>
    <Hint>{hint}</Hint>
    <Label>Flow</Label>
    <div className="grid grid-cols-4 gap-2">{FLOWS.map(([k, l]) => { const on = f.flow === k
      return <motion.button key={k} whileTap={{ scale: .95 }} onClick={() => setF({ ...f, flow: k })} aria-pressed={on}
        className={`h-[76px] rounded-[20px] flex flex-col items-center justify-center gap-1 ${on ? 'border-2 border-white shadow-[0_6px_18px_-6px_rgba(139,92,246,.45)]' : 'glass'}`} style={on ? { background: TINT.pink } : undefined}>
        <DropMark level={l} /><span className="text-[11px] font-bold text-plum">{k}</span></motion.button> })}</div>
    <Card className="p-3.5 mt-3 flex items-center gap-3">
      <div className="flex-1"><p className="text-sm font-bold text-plum">Period has ended</p><p className="text-[11px] text-muted">{f.end ? `${len} day${len === 1 ? '' : 's'} · tap a day above to change` : 'Turn on when bleeding stops'}</p></div>
      <button role="switch" aria-checked={!!f.end} aria-label="Period has ended" onClick={() => { buzz(); const end = f.end ? null : (keyOf() < f.start ? f.start : keyOf()); setF({ ...f, end }); setPicking(end ? null : 'end') }}
        className={`w-14 h-8 rounded-full p-1 transition-colors ${f.end ? 'bg-amethyst' : 'bg-plum/15'}`}><motion.span layout className={`block w-6 h-6 rounded-full bg-white shadow ${f.end ? 'ml-auto' : ''}`} /></button>
    </Card>
    <Label hint="optional">How does your body feel?</Label>
    <div className="flex flex-wrap gap-1.5">{PSYM.map(s => { const on = f.symptoms.includes(s)
      return <OptionPill key={s} on={on} onClick={() => setF({ ...f, symptoms: on ? f.symptoms.filter(x => x !== s) : [...f.symptoms, s] })} className="!rounded-full">{on && <Check size={13} />}{s}</OptionPill> })}</div>
    <Label hint="optional">A note to yourself</Label>
    <textarea value={f.note} onChange={e => setF({ ...f, note: e.target.value })} rows={2} placeholder="Anything you want to remember…" className="w-full glass rounded-2xl p-3 text-[13px] text-plum placeholder:text-muted outline-none focus:ring-2 focus:ring-amethyst/40 resize-none" />
    {!c.sample && !entry && <p className="text-[11px] text-muted mt-2">Your average cycle is {c.len} days.</p>}
  </Sheet>
}

function OvulationSheet({ entry, onClose }) {
  const { saveOvulation, c, profile } = useCycle(); const { say } = useCycleUI()
  const [f, setF] = useState(() => ({ date: keyOf(), signs: [], temp: '', confidence: 'estimated', ...entry }))
  const [hint, setHint] = useState(''); const once = useOnce()
  const pts = f.signs.reduce((a, k) => a + (SIGNS.find(s => s.k === k)?.pts || 0), 0)
  const save = once(() => { saveOvulation({ ...f, temp: f.temp.replace(',', '.') }); buzz(15); say(entry?.id ? "Updated, love 💜" : `Logged, ${profile.name || 'love'}${pts ? ` · +${pts} petals 🌸` : ""} Your body is wise 💜`); onClose() })
  return <Sheet title={entry?.id ? 'Edit ovulation' : 'Log ovulation'} sub={c.sample ? 'Tell us what you noticed. Every sign helps.' : `Estimated around ${fmt(c.ovDate)} this cycle.`} onClose={onClose}
    footer={<PrimaryButton onClick={save} className="w-full !h-14">{entry?.id ? 'Save changes' : `Save ovulation${pts ? ` · +${pts} petals` : ''}`}</PrimaryButton>}>
    <Label>Date <span className="font-normal text-muted text-[12px] ml-1">{fmt(parseKey(f.date), { weekday: 'short', month: 'short', day: 'numeric' })}</span></Label>
    <div className="glass rounded-3xl p-2"><CycleCalendar mode="single" value={f.date} onPick={k => { setHint(''); setF({ ...f, date: k }) }} onFuture={() => setHint('Ovulation can be logged once it’s happened. Your estimate is marked with a flower 🌼')} /></div>
    <Hint>{hint}</Hint>
    <Label hint="tap all that apply">Signs you noticed</Label>
    <div className="flex flex-col gap-1.5">{SIGNS.map(s => { const on = f.signs.includes(s.k)
      return <div key={s.k}><OptionPill on={on} onClick={() => setF({ ...f, signs: on ? f.signs.filter(x => x !== s.k) : [...f.signs, s.k], confidence: s.k === 'lh' && !on ? 'lh' : f.confidence })} aria-pressed={on} className="w-full !min-h-[50px] !gap-3">
        <span className={`w-7 h-7 rounded-full grid place-items-center shrink-0 ${on ? 'bg-white/25' : 'bg-white text-amethyst'}`}>{on ? <Check size={14} /> : <span className="text-[11px] font-bold">+{s.pts}</span>}</span>
        <span className="flex-1"><span className="block text-[13px] font-bold leading-tight">{s.t}</span><span className={`block text-[11px] font-normal ${on ? 'text-white' : 'text-muted'}`}>{s.d}</span></span></OptionPill>
        {s.k === 'bbt' && on && <div className="flex items-center gap-2 mt-1.5 ml-11"><input inputMode="decimal" value={f.temp} onChange={e => setF({ ...f, temp: e.target.value.replace(/[^0-9.,]/g, '') })} placeholder="36.7" aria-label="Temperature in °C" className="w-24 h-11 glass rounded-2xl px-3 text-[13px] text-plum outline-none focus:ring-2 focus:ring-amethyst/40" /><span className="text-[12px] text-muted">°C this morning (optional)</span></div>}
      </div> })}</div>
    <Label>How sure are you?</Label>
    <div className="grid grid-cols-2 gap-2">{[['estimated', 'Estimated', 'From signs & timing'], ['lh', 'LH-confirmed', 'Positive LH test']].map(([k, t, d]) => { const on = f.confidence === k
      return <motion.button key={k} whileTap={{ scale: .96 }} onClick={() => setF({ ...f, confidence: k })} aria-pressed={on} className={`rounded-[20px] p-3 text-left ${on ? 'border-2 border-white shadow-[0_6px_18px_-6px_rgba(139,92,246,.45)]' : 'glass'}`} style={on ? { background: TINT.sage } : undefined}>
        <p className="text-[13px] font-bold text-plum">{t}</p><p className="text-[11px] text-muted">{d}</p></motion.button> })}</div>
    <p className="text-[11px] text-muted mt-3">Logging isn’t contraception. It’s a loving way to learn your pattern.</p>
  </Sheet>
}

export function CycleSheets() {
  const { sheet, close, toast } = useCycleUI()
  return <>
    <AnimatePresence>{sheet?.kind === 'period' && <PeriodSheet key="p" entry={sheet.entry} onClose={close} />}{sheet?.kind === 'ovulation' && <OvulationSheet key="o" entry={sheet.entry} onClose={close} />}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-28 left-4 right-4 max-w-[398px] mx-auto glass !bg-white/95 text-plum font-bold text-xs rounded-full px-4 py-3 z-[110] text-center">{toast}</motion.div>}</AnimatePresence>
  </>
}

// ── history list (Cycle) ──
export function LogsList() {
  const { periods, ovulations, remove } = useCycle(); const { open } = useCycleUI()
  const [show, setShow] = useState(false); const [del, setDel] = useState(null)
  const rows = [...periods.map(p => ({ kind: 'periods', sheet: 'period', e: p, k: p.start })), ...ovulations.map(o => ({ kind: 'ovulations', sheet: 'ovulation', e: o, k: o.date }))].sort((a, b) => b.k.localeCompare(a.k))
  return <Disclosure className="mt-3" title="Your logs" sub={rows.length ? `${periods.length} period${periods.length === 1 ? '' : 's'} · ${ovulations.length} ovulation${ovulations.length === 1 ? '' : 's'}` : 'Nothing logged yet'}
    icon={<IconMark tint={TINT.pink}><DropMark level={2} size={18} /></IconMark>} open={show} setOpen={setShow}>
    <div className="px-3 pb-3 flex flex-col gap-1.5" data-shot="logs">
      {!rows.length && <p className="text-[12px] text-muted px-1 pb-1">When you log a period or ovulation, it shows up here so you can edit it anytime.</p>}
      {rows.map(({ kind, sheet, e }) => { const isP = kind === 'periods', d = parseKey(isP ? e.start : e.date)
        return <div key={e.id} className="rounded-2xl bg-white/70 p-2.5 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: isP ? TINT.pink : TINT.sage }}>{isP ? <DropMark level={FLOWS.find(x => x[0] === e.flow)?.[1] || 2} size={16} /> : <BloomMark size={18} />}</span>
          <div className="flex-1 min-w-0"><p className="text-[13px] font-bold text-plum leading-tight">{isP ? `Period · ${fmt(d)}${e.end ? `–${fmt(parseKey(e.end))}` : ''}` : `Ovulation · ${fmt(d)}`}</p>
            <p className="text-[11px] text-muted truncate">{isP ? [e.flow, e.end ? `${diffDays(parseKey(e.end), d) + 1} days` : 'ongoing', ...e.symptoms].join(' · ') : [e.confidence === 'lh' ? 'LH-confirmed' : 'Estimated', ...e.signs.map(k => SIGNS.find(s => s.k === k)?.t), e.temp && `${e.temp}°C`].filter(Boolean).join(' · ')}</p></div>
          {del === e.id ? <button onClick={() => { remove(kind, e.id); setDel(null) }} className="h-9 px-3 rounded-full bg-[#F5CFF0] text-plum text-[11px] font-bold">Delete?</button>
            : <><button onClick={() => open(sheet, e)} aria-label="Edit" className="w-9 h-9 rounded-full bg-white grid place-items-center text-plum"><Pencil size={14} /></button>
              <button onClick={() => setDel(e.id)} aria-label="Delete" className="w-9 h-9 rounded-full bg-white grid place-items-center text-muted"><Trash2 size={14} /></button></>}
        </div> })}
    </div>
  </Disclosure>
}

// ── full month view (Cycle) with a tap-for-details panel ──
const PHASE_NAMES = ['Menstrual · inner winter', 'Follicular · inner spring', 'Ovulatory · inner summer', 'Luteal · inner autumn']
export function CycleCalendarCard() {
  const { c: cy, ovulations, signs } = useCycle(); const { open } = useCycleUI()
  const [sel, setSel] = useState(null)
  const k = sel, d = k && parseKey(k), fut = k && k > keyOf(), info = k && cy.infoFor(k)
  const per = k && cy.logged.get(k), ov = k && ovulations.find(o => o.date === k), sg = k ? signs[k] || [] : []
  const lines = !k ? [] : [
    per && `Period · ${per.flow}${per.start === k ? ' · first day' : ''}`, ov && `Ovulation logged${ov.confidence === 'lh' ? ' · LH-confirmed' : ''}`,
    !per && cy.predicted.has(k) && k >= keyOf() && 'Period predicted', !ov && cy.ovPred.has(k) && 'Estimated ovulation 🌼', !per && cy.fertileSet.has(k) && 'Fertile window',
    sg.length && `Signs: ${sg.map(x => SIGNS.find(s => s.k === x)?.t).filter(Boolean).join(', ')}`, per?.start === k && per.note && `“${per.note}”`].filter(Boolean)
  return <Card className="p-3" data-shot="calendar">
    <CycleCalendar mode="view" selected={sel} onPick={x => setSel(s => s === x ? null : x)} />
    <AnimatePresence initial={false}>{k && <motion.div key="detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden" data-shot="day-detail">
      <div className="mt-2 rounded-2xl bg-white/80 p-3">
        <div className="flex items-start justify-between gap-2">
          <div><p className="text-[15px] font-extrabold text-plum leading-tight">{fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <p className="text-[12px] text-muted mt-0.5">{info ? `Cycle day ${info.cd} · ${PHASE_NAMES[info.phase]}` : 'Before your first logged period'}</p></div>
          <button onClick={() => setSel(null)} aria-label="Close day details" className="w-9 h-9 -mr-1 -mt-1 rounded-full grid place-items-center text-muted"><X size={15} /></button></div>
        {lines.length ? <ul className="mt-2 space-y-1">{lines.map(l => <li key={l} className="text-[12px] text-plum flex gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amethyst mt-1.5 shrink-0" />{l}</li>)}</ul>
          : <p className="text-[12px] text-muted mt-2">Nothing logged yet, a quiet day.</p>}
        {fut ? <p className="text-[11px] text-muted mt-3">This day hasn’t happened yet. Predictions update as you log 💜</p>
          : <div className="grid grid-cols-2 gap-2 mt-3">
            <motion.button whileTap={{ scale: .96 }} onClick={() => { buzz(); open('period', per || { start: k }) }} className="h-11 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-bold text-plum" style={{ background: TINT.pink }}><DropMark level={3} size={14} />{per ? 'Edit period' : 'Log period here'}</motion.button>
            <motion.button whileTap={{ scale: .96 }} onClick={() => { buzz(); open('ovulation', ov || { date: k }) }} className="h-11 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-bold text-plum" style={{ background: TINT.sage }}><Bloom solid size={14} />{ov ? 'Edit ovulation' : 'Log ovulation here'}</motion.button>
          </div>}
      </div>
    </motion.div>}</AnimatePresence>
    <Legend className="mt-3 px-1" />
  </Card>
}
