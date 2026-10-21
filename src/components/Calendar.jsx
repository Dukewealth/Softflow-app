import { tx, LOCALE } from '../i18n.js'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCycle, keyOf, parseKey } from '../cycle'
import { TINT } from './ui'

export const buzz = (ms = 8) => { try { navigator.vibrate?.(ms) } catch {} }
const WK = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const PINK = '#F4A6C0', PINK_FILL = '#F9CFE0'
export const Bloom = ({ solid, size = 12 }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
  {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx="12" cy="6.5" rx="3.6" ry="5" fill={solid ? '#8B5CF6' : '#fff'} stroke="#8B5CF6" strokeWidth={solid ? 0 : 1.6} opacity={solid ? .8 : 1} transform={`rotate(${i * 72} 12 12)`} />)}
  <circle cx="12" cy="12" r="3" fill={solid ? '#fff' : '#C4B5FD'} /></svg>

export function Legend({ className = '' }) {
  const items = [[<span className="w-3.5 h-3.5 rounded-full" style={{ background: PINK_FILL }} />, 'Period'], [<span className="w-3.5 h-3.5 rounded-full border-2 border-dashed" style={{ borderColor: PINK }} />, 'Predicted'],
    [<span className="w-3.5 h-3.5 rounded-full" style={{ background: TINT.sage }} />, 'Fertile'], [<Bloom solid size={13} />, 'Ovulation'], [<Bloom size={13} />, 'Estimated'],
    [<span className="w-3.5 h-3.5 rounded-full ring-2 ring-amethyst" />, 'Today'], [<span className="w-1.5 h-1.5 rounded-full bg-amethyst mx-1" />, tx("Notes & signs")]]
  return <div className={`flex flex-wrap gap-x-3 gap-y-1.5 ${className}`}>{items.map(([m, t]) => <span key={t} className="flex items-center gap-1.5 text-[10px] text-muted font-semibold">{m}{tx(t)}</span>)}</div>
}

/* mode: 'view' (tap → onPick) | 'single' (value) | 'range' (start/end, tap start then end) */
export function CycleCalendar({ mode = 'view', value, start, end, onPick, onFuture, selected, allowFuture = mode === 'view', initialMonth }) {
  const c = useCycle(), cy = c.c, today = new Date(), tk = keyOf(today)
  const base = initialMonth ? parseKey(initialMonth) : value ? parseKey(value) : start ? parseKey(start) : today
  const [m, setM] = useState(() => new Date(base.getFullYear(), base.getMonth(), 1)); const [dir, setDir] = useState(0)
  const move = n => { setDir(n); buzz(5); setM(x => new Date(x.getFullYear(), x.getMonth() + n, 1)) }
  const sx = useRef(null)
  const first = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  const isThisMonth = m.getFullYear() === today.getFullYear() && m.getMonth() === today.getMonth()
  const tap = k => { const fut = k > tk; if (fut && !allowFuture) { buzz([6, 40, 6]); onFuture?.(k); return } buzz(); onPick?.(k) }
  return <div>
    <div className="flex items-center justify-between mb-1">
      <button onClick={() => move(-1)} aria-label={tx("Previous month")} className="w-11 h-11 rounded-full grid place-items-center text-plum active:bg-white/70"><ChevronLeft size={18} /></button>
      <div className="flex items-center gap-2"><p className="text-sm font-bold text-plum" aria-live="polite">{m.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })}</p>
        {!isThisMonth && <button onClick={() => { setDir(m < today ? 1 : -1); setM(new Date(today.getFullYear(), today.getMonth(), 1)); buzz(5) }} className="h-7 px-2.5 rounded-full bg-lav text-amethyst text-[11px] font-bold">{tx("Today")}</button>}</div>
      <button onClick={() => move(1)} aria-label={tx("Next month")} className="w-11 h-11 rounded-full grid place-items-center text-plum active:bg-white/70"><ChevronRight size={18} /></button>
    </div>
    <div className="grid grid-cols-7 text-center mb-0.5">{WK.map((w, i) => <span key={i} className="text-[10px] text-muted font-semibold">{w}</span>)}</div>
    <div className="overflow-hidden touch-pan-y" onPointerDown={e => (sx.current = [e.clientX, e.clientY])} onPointerUp={e => { if (!sx.current) return; const dx = e.clientX - sx.current[0], dy = e.clientY - sx.current[1]; sx.current = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1) }}>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div key={keyOf(m)} custom={dir} initial={{ x: dir * 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -dir * 40, opacity: 0 }} transition={{ duration: .22 }} className="grid grid-cols-7 gap-y-0.5">
          {Array.from({ length: first }).map((_, i) => <span key={'b' + i} />)}
          {Array.from({ length: n }, (_, i) => { const k = keyOf(new Date(m.getFullYear(), m.getMonth(), i + 1))
            const real = !cy.sample, per = cy.logged.has(k), pred = real && !per && cy.predicted.has(k) && k >= tk, fer = real && cy.fertileSet.has(k) && !per, ovL = cy.ovLogged.has(k), ovP = real && !ovL && cy.ovPred.has(k)
            const dot = (c.signs[k] || []).length || cy.logged.get(k)?.start === k && cy.logged.get(k)?.note
            const inRange = mode === 'range' && start && end && k > start && k < end, isEnd = mode === 'range' && (k === start || k === end)
            const sel = mode === 'single' ? k === value : mode === 'range' ? isEnd : k === selected
            const fut = k > tk
            return <motion.button key={k} whileTap={{ scale: .86 }} onClick={() => tap(k)} aria-pressed={sel} data-day={k}
              aria-label={`${parseKey(k).toLocaleDateString(LOCALE, { weekday: "long", month: "long", day: "numeric" })}${per ? tx(", period") : ''}${pred ? tx(", predicted period") : ''}${fer ? tx(", fertile") : ''}${ovL ? tx(", ovulation logged") : ovP ? tx(", estimated ovulation") : ''}`}
              className="relative h-11 grid place-items-center">
              {inRange && <span className="absolute inset-y-1 -inset-x-0 bg-[#F9CFE0]/70" />}
              <span className={`relative w-10 h-10 rounded-full grid place-items-center text-[13px] font-semibold transition-colors ${sel ? 'bg-amethyst text-white shadow-md shadow-violet-300' : 'text-plum'} ${fut && !allowFuture ? 'opacity-40' : ''} ${k === tk && !sel ? 'ring-2 ring-amethyst' : ''} ${pred && !sel ? 'border-2 border-dashed' : ''}`}
                style={sel ? undefined : { background: per || inRange ? PINK_FILL : fer ? TINT.sage : undefined, borderColor: pred ? PINK : undefined }}>
                {i + 1}
                {(ovL || ovP) && <span className="absolute -top-0.5 -right-0.5"><Bloom solid={ovL} /></span>}
                {dot ? <span className={`absolute bottom-1 w-1 h-1 rounded-full ${sel ? 'bg-white' : 'bg-amethyst'}`} /> : null}
              </span>
            </motion.button> })}
        </motion.div>
      </AnimatePresence>
    </div>
  </div>
}
