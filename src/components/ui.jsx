import { tx, LOCALE, LANG, LANGS, setLang } from '../i18n.js'
import { motion, AnimatePresence } from 'framer-motion'
import { Component, useEffect, useRef, useState, useId } from 'react'
import { Volume2, VolumeX, Square, Languages, Check, Play, Pause } from 'lucide-react'
import { speak, stop as voiceStop, useVoiceOn } from '../voice'
// unique, url()-safe ids for inline SVG defs (screens stay mounted, so fixed ids would collide)
export const useSvgId = p => p + useId().replace(/[^a-zA-Z0-9_-]/g, '')
export const stagger = { hidden: {}, show: { transition: { staggerChildren: .07 } } }
export const rise = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } } }
export const press = { whileTap: { scale: .97 }, whileHover: { y: -2 } }
export const Card = ({ className = '', children, ...p }) => (
  <motion.div variants={rise} {...p} className={`glass rounded-3xl ${className}`}>{children}</motion.div>)
export const Avatars = ({ list, n = 4 }) => (
  <div className="flex -space-x-2">{list.slice(0, n).map((s, i) => <img decoding="async" loading="lazy" key={i} src={s} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-white" />)}</div>)
export const SectionTitle = ({ children, action, onAction }) => <SectionHeader title={children} action={action} onAction={onAction} />
export const Chip = ({ active, onClick, children, group = 'a', ...p }) => (
  <motion.button whileTap={{ scale: .94 }} onClick={onClick} {...p}
    className={`relative shrink-0 h-11 px-5 rounded-full text-[13px] font-semibold transition-colors ${active ? 'text-white' : 'glass text-muted'}`}>
    {active && <motion.span layoutId={`chipActive-${group}`} className="absolute inset-0 rounded-full bg-amethyst" />}<span className="relative">{typeof children === 'string' ? tx(children) : children}</span></motion.button>)
export const Arrow = ({ className = '' }) => (
  <span className={`w-10 h-10 rounded-full grid place-items-center ${className}`}><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>)
export const Photo = ({ src, alt = '', className = '' }) => {
  return <motion.img src={src} alt={alt} loading="lazy" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .6 }} className={`object-cover ${className}`} />
}
// custom visuals
export const CycleRing = ({ day = 14, size = 56, total = 28 }) => {
  const r = size / 2 - 5, C = 2 * Math.PI * r
  const segs = [[0, 5, '#F4A6C0'], [5, 12, '#C4B5FD'], [12, 16, '#86D8A8'], [16, 28, '#F7CF8A']]
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
    {segs.map(([a, b, c]) => <circle key={a} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth="6" strokeDasharray={`${C * (b - a) / total - 2} ${C}`} strokeDashoffset={-C * a / total} strokeLinecap="round" />)}
    <motion.circle cx={size / 2 + r * Math.cos(2 * Math.PI * (day - .5) / total)} cy={size / 2 + r * Math.sin(2 * Math.PI * (day - .5) / total)} r="5" fill="#fff" stroke="#8B5CF6" strokeWidth="2.5" initial={{ scale: 0 }} animate={{ scale: 1 }} />
  </svg>
}
export const DropFill = ({ level = .6, color = '#60C38A' }) => { const id = useSvgId('drop'); return (
  <svg width="34" height="42" viewBox="0 0 34 42"><defs><clipPath id={id}><path d="M17 2C10 12 3 19 3 27a14 14 0 0 0 28 0C31 19 24 12 17 2Z" /></clipPath></defs>
    <path d="M17 2C10 12 3 19 3 27a14 14 0 0 0 28 0C31 19 24 12 17 2Z" fill="#fff" opacity=".7" />
    <g clipPath={`url(#${id})`}><motion.rect x="0" width="34" height="42" fill={color} initial={{ y: 42 }} animate={{ y: 42 - 40 * level }} transition={{ duration: 1.2, ease: 'easeOut' }} /></g></svg>) }
export const Spark = ({ pts = [3, 4, 3, 5, 6, 8, 7], color = '#C2416B' }) => {
  const max = Math.max(...pts), d = pts.map((p, i) => `${i ? 'L' : 'M'}${i * (60 / (pts.length - 1))},${26 - (p / max) * 22}`).join(' ')
  return <svg width="60" height="28"><motion.path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} /></svg>
}

export const Clock = ({ children }) => <span className="inline-flex items-center gap-1.5 text-[11px] text-muted font-medium whitespace-nowrap shrink-0"><svg width="13" height="13" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.8" stroke="currentColor" strokeWidth="1.4"/><path d="M7 4v3l2 1.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>{children}</span>
export const ArrowBtn = ({ solid, onClick, className = '' }) => <motion.button whileTap={{ scale: .88 }} onClick={onClick} aria-label={tx("Open")} className={`w-11 h-11 rounded-full grid place-items-center shrink-0 ${solid ? 'bg-amethyst text-white shadow-md shadow-violet-300' : 'bg-white/60 border border-white/80 text-plum backdrop-blur'} ${className}`}><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></motion.button>
export function WeekStrip({ active, onPick }) {
  const t = new Date(); const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(t); d.setDate(t.getDate() - 3 + i); return d })
  const sel = active ?? 3
  return <motion.div variants={rise} className="flex justify-between gap-1.5 mt-4">{days.map((d, i) => { const on = i === sel
    return <motion.button key={i} whileTap={{ scale: .92 }} onClick={() => onPick?.(i)} className={`relative flex-1 h-[52px] rounded-2xl flex flex-col items-center justify-center ${on ? 'text-white' : 'glass text-plum'}`}>
      {on && <motion.span layoutId="weekSel" className="absolute inset-0 rounded-2xl bg-amethyst shadow-md shadow-violet-300" />}
      <span className={`relative text-[10px] ${on ? 'text-white' : 'text-muted'}`}>{d.toLocaleDateString(LOCALE, { weekday: 'short' })}</span>
      <span className="relative text-[15px] font-bold">{d.getDate()}</span></motion.button> })}</motion.div>
}
export const Blobs = () => <div aria-hidden className="pointer-events-none fixed inset-0 max-w-[430px] tab:max-w-none mx-auto overflow-hidden -z-0">
  {[[tx("#D9C9FF"),'-8%','-6%',260],[tx("#FFD3E4"),'55%','18%',240],[tx("#C9F0DA"),'-10%','52%',260],[tx("#E4D8FF"),'60%','72%',280]].map(([c,x,y,s],i)=>
  <motion.div key={i} className="absolute rounded-full blur-3xl opacity-70" style={{ background: c, left: x, top: y, width: s, height: s }} />)}</div>

/* ── Shared design system (tokens taken from Home) ──────────────────────────
   surface: .glass (white/68, white edge, soft violet shadow) · radii: card 3xl(24) / photo card 28 / hero 32 / pill full
   type: h1 28/800 · section 20/800 · card title 16/800 · body 12–13 muted · meta 10–11
   tints: lav #E4D8FF · pink #F5CFF0 · sage #D7F2E1 · sand #FDF1DC  */
export const TINT = { lav: '#E4D8FF', pink: '#F5CFF0', sage: '#D7F2E1', sand: '#FDF1DC' }
export const SectionHeader = ({ title, sub, action, onAction, right }) => (
  <motion.div variants={rise} className="mt-8 mb-3">
    <div className="flex items-center justify-between gap-3"><h2 className="text-[20px] font-extrabold tracking-tight text-plum">{title}</h2>
      {right}{action && <button onClick={onAction} className="text-xs font-semibold text-muted min-h-[44px] px-1">{action}</button>}</div>
    {sub && <p className="text-[13px] text-muted -mt-0.5">{sub}</p>}
  </motion.div>)
export const Tag = ({ children, className = '' }) => <span className={`text-[10px] font-bold bg-white/85 text-plum px-2.5 py-1 rounded-full whitespace-nowrap ${className}`}>{children}</span>
/* PhotoCard. `fixed` gives carousel/grid cards one shared height that grows with the taller tab photo (140 → 170px), so the body and its action never get squeezed. */
export const PHOTO_CARD_H = 'h-[272px] tab:h-[302px]'
export const PhotoCard = ({ img, alt = '', tint = TINT.lav, tag, badge, title, meta, children, className = '', w = 'w-[min(78vw,300px)]', fixed = false, ...p }) => (
  <motion.div {...p} className={`relative snap-start shrink-0 ${w} ${fixed ? PHOTO_CARD_H : ''} rounded-[28px] overflow-hidden shadow-sm border border-white/60 flex flex-col ${className}`} style={{ background: tint }}>
    <div className="relative h-[140px] tab:h-[170px] shrink-0"><img decoding="async" loading="lazy" src={img} alt={alt} className="absolute inset-0 w-full h-full object-cover object-[50%_25%]" />
      {tag && <Tag className="absolute left-3 top-3">{tag}</Tag>}{badge && <span className="absolute right-3 top-3">{badge}</span>}</div>
    <div className="p-4 flex flex-col flex-1 min-h-0">
      <div className="flex items-center justify-between gap-2"><h3 className="font-extrabold text-plum text-[16px] leading-tight">{title}</h3>{meta && <Clock>{meta}</Clock>}</div>
      {children}
    </div>
  </motion.div>)
export const PrimaryButton = ({ children, className = '', ...p }) => <motion.button whileTap={{ scale: .97 }} {...p} className={`h-12 px-5 rounded-full bg-amethyst text-white font-bold text-sm shadow-md shadow-violet-300 disabled:opacity-40 ${className}`}>{children}</motion.button>
/* Secondary button: same size and shape as PrimaryButton, soft white glass (e.g. "Maybe later"). */
export const SecondaryButton = ({ children, className = '', ...p }) => <motion.button whileTap={{ scale: .97 }} {...p} className={`h-12 px-5 rounded-full bg-white/80 border border-white text-plum font-bold text-sm disabled:opacity-40 ${className}`}>{children}</motion.button>
/* Card action pill: a toggle at the foot of a card (e.g. "Add to my day" / "In my day"). Pinned to the bottom, never shrinks. */
export const CardAction = ({ on, onClick, icon, children, className = '' }) => <motion.button whileTap={{ scale: .94 }} onClick={onClick} aria-pressed={on}
  className={`mt-auto self-start shrink-0 h-10 pl-1.5 pr-4 rounded-full text-xs font-bold flex items-center gap-2 whitespace-nowrap ${on ? 'bg-amethyst text-white' : 'bg-white/90 text-plum'} ${className}`}>
  <span className={`w-7 h-7 rounded-full grid place-items-center shrink-0 ${on ? 'bg-white/25' : 'bg-lav text-amethyst'}`}>{icon}</span>{children}</motion.button>
export const ArrowButton = ArrowBtn
export const StatTile = ({ tint = TINT.lav, visual, value, label, className = '', ...p }) => (
  <Card {...press} {...p} className={`p-3 flex flex-col ${className}`} style={{ background: tint + 'B3' }}>
    {visual}<p className="mt-auto text-[15px] font-extrabold text-plum leading-none">{value}</p><p className="text-[10px] text-muted mt-1 leading-tight">{label}</p></Card>)
export const OptionPill = ({ on, tone, children, className = '', ...p }) => (
  <motion.button whileTap={{ scale: .96 }} {...p} className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-semibold text-left flex items-center gap-2 transition-colors ${tone === 'right' ? 'bg-[#D7F2E1] text-plum' : tone === 'wrong' ? 'bg-[#F5CFF0] text-plum' : on ? 'bg-amethyst text-white' : 'bg-lav text-plum'} ${className}`}>{children}</motion.button>)
export function Disclosure({ title, sub, icon, open, setOpen, children, className = '' }) {
  return <Card className={`overflow-hidden ${className}`}>
    <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full min-h-[56px] p-3.5 flex items-center gap-3 text-left">
      {icon}<span className="flex-1"><span className="block font-bold text-plum text-sm">{title}</span>{sub && <span className="block text-[11px] text-muted">{sub}</span>}</span>
      <motion.span animate={{ rotate: open ? 180 : 0 }} className="w-9 h-9 rounded-full bg-white/70 grid place-items-center text-muted"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="m6 9 6 6 6-6"/></svg></motion.span></button>
    <AnimatePresence initial={false}>{open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">{children}</motion.div>}</AnimatePresence>
  </Card>
}
export const IconMark = ({ tint = TINT.lav, children }) => <span className="w-12 h-12 rounded-2xl grid place-items-center shrink-0" style={{ background: tint }}>{children}</span>
/* mount children only when near the viewport (keeps first tab visit fast) */
export function LazyMount({ minH = 400, children }) {
  const ref = useRef(null); const [on, setOn] = useState(false)
  useEffect(() => { if (on) return; const el = ref.current; if (!el) return
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setOn(true); io.disconnect() } }, { rootMargin: '300px 0px' }); io.observe(el); return () => io.disconnect() }, [on])
  return <div ref={ref} style={on ? undefined : { minHeight: minH }}>{on && children}</div>
}
/* Segmented control: the Home filter chips (Chip + shared amethyst pill) as an accessible tablist */
export function Segmented({ label, tabs, value, onChange, group, className = '' }) {
  const keys = e => { const i = tabs.findIndex(t => t[0] === value), n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return
    e.preventDefault(); const t = tabs[(i + n + tabs.length) % tabs.length][0]; onChange(t); requestAnimationFrame(() => document.getElementById(`${group}-tab-${t}`)?.focus()) }
  const ref = useRef(null)
  useEffect(() => { const el = document.getElementById(`${group}-tab-${value}`), box = ref.current; if (el && box && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' }) }, [value])
  return <motion.div ref={ref} variants={rise} role="tablist" aria-label={label} onKeyDown={keys} className={`flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-1 ${className}`}>
    {tabs.map(([k, t]) => <Chip key={k} group={group} active={value === k} onClick={() => onChange(k)} role="tab" id={`${group}-tab-${k}`} aria-selected={value === k} aria-controls={`${group}-panel`} tabIndex={value === k ? 0 : -1}>{t}</Chip>)}
  </motion.div>
}
/* the panel under a Segmented control. Plain keyed div + CSS fade-in (.sf-pane), no AnimatePresence "wait":
   the new pane mounts at once and is visible even if an animation never runs (Android WebView, battery saver, rapid taps).
   Each pane sits in its own error boundary, so one failing section never blanks the screen. */
export class PaneBoundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err) { try { console.warn('[pane]', err?.message) } catch {} }
  componentDidUpdate(prev) { if (prev.k !== this.props.k && this.state.err) this.setState({ err: null }) }
  render() { return this.state.err ? <div role="alert" className="mt-3 rounded-3xl bg-white/80 p-5 text-center"><p className="font-extrabold text-plum">{tx("This section didn’t load")}</p>
    <p className="text-[13px] text-muted mt-1">{tx("Please try again. Your data is safe.")}</p>
    <button onClick={() => this.setState({ err: null })} className="mt-3 min-h-[44px] px-5 rounded-full bg-amethyst text-white text-sm font-bold">{tx("Try again")}</button></div> : this.props.children }
}
export const Pane = ({ group, k, children }) => <div key={k} id={`${group}-panel`} role="tabpanel" aria-labelledby={`${group}-tab-${k}`} className="sf-pane">
  <PaneBoundary k={k}><motion.div variants={stagger} initial={false} animate="show">{children}</motion.div></PaneBoundary></div>
/* a row card that opens a sheet: same as Profile's link rows (IconMark + text + amethyst arrow) */
export const EntryCard = ({ icon, tint = TINT.lav, title, sub, onClick, right, className = '' }) => <motion.button variants={rise} whileTap={{ scale: .98 }} onClick={onClick} aria-haspopup="dialog" className={`block w-full text-left ${className}`}>
  <span className="glass rounded-3xl p-4 flex items-center gap-3"><IconMark tint={tint}>{icon}</IconMark><span className="flex-1 min-w-0"><span className="block font-bold text-plum text-sm">{title}</span>{sub && <span className="block text-[12px] text-muted leading-snug">{sub}</span>}</span>
    {right}<span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span></span>
</motion.button>
/* "See all" toggle in the SectionHeader action style */
export const MoreButton = ({ open, onClick, more, less = tx("Show less"), controls }) => <motion.button variants={rise} whileTap={{ scale: .96 }} onClick={onClick} aria-expanded={open} aria-controls={controls}
  className="mt-2 mx-auto flex items-center gap-1.5 h-11 px-5 rounded-full glass text-[13px] font-semibold text-plum">{open ? less : more}
  <motion.svg animate={{ rotate: open ? 180 : 0 }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="m6 9 6 6 6-6"/></motion.svg></motion.button>

/* Language picker: the shared Chip in a radio row. Changing language saves it and reloads (see src/i18n.js). */
export const LanguagePicker = ({ className = '' }) => <div role="radiogroup" aria-label={tx("Language")} className={`flex gap-2 flex-wrap ${className}`}>
  {LANGS.map(l => <Chip key={l.id} group="lang" active={LANG === l.id} role="radio" aria-checked={LANG === l.id} lang={l.id} onClick={() => LANG !== l.id && setLang(l.id)}>{l.name}</Chip>)}</div>

// Voice guidance controls (see src/voice.js, DESIGN_SYSTEM.md "Voice guidance"). Pill toggle shared by every step player.
export const VoiceToggle = ({ className = '' }) => { const [on, set] = useVoiceOn()
  return <button type="button" onClick={() => set(!on)} aria-pressed={on} aria-label={on ? tx("Voice guidance on. Tap to mute") : tx("Voice guidance off. Tap to turn on")}
    className={`min-h-[36px] px-3 rounded-full border border-white text-[11px] font-bold inline-flex items-center gap-1.5 ${on ? 'bg-white/90 text-amethyst' : 'bg-white/60 text-muted'} ${className}`}>
    {on ? <Volume2 size={14} /> : <VolumeX size={14} />}{on ? tx("Voice on") : tx("Voice off")}</button> }
// Gentle one-tap fallback when the browser blocked hands-free audio (no tap yet on this page).
export const TapToHear = ({ show, onTap, className = '' }) => { const [on] = useVoiceOn(); if (!show || !on) return null
  return <button type="button" onClick={onTap} data-tap-hear className={`min-h-[36px] px-3 rounded-full bg-white border border-amethyst/40 text-amethyst text-[11px] font-bold inline-flex items-center gap-1.5 shadow-sm ${className}`}>
    <Volume2 size={14} />{tx("Tap to hear")}</button> }
// Pause / play for hands-free card flows (voice + auto-advance)
export const AutoToggle = ({ paused, onToggle, className = '' }) => <button type="button" onClick={onToggle} aria-pressed={!paused} aria-label={paused ? tx("Resume guided play") : tx("Pause guided play")}
  className={`min-h-[36px] px-3 rounded-full bg-white/90 border border-white text-plum text-[11px] font-bold inline-flex items-center gap-1.5 ${className}`}>
  {paused ? <><Play size={12} />{tx("Resume")}</> : <><Pause size={12} />{tx("Pause")}</>}</button>
// Listen: reads one card aloud (for cards without a timer). Stops when unmounted or the text changes.
export const ListenButton = ({ text, className = '' }) => { const [on] = useVoiceOn(); const [playing, setPlaying] = useState(false)
  useEffect(() => { setPlaying(false); return () => { voiceStop() } }, [text])
  if (!on) return null
  return <button type="button" onClick={() => { if (playing) { voiceStop(); setPlaying(false) } else { speak(text, () => setPlaying(false)); setPlaying(true) } }} aria-pressed={playing}
    className={`min-h-[36px] px-3 rounded-full bg-white/90 border border-white text-plum text-[11px] font-bold inline-flex items-center gap-1.5 ${className}`}>
    {playing ? <Square size={12} /> : <Volume2 size={14} />}{playing ? tx("Stop") : tx("Listen")}</button> }

/* Language button (Home header): frosted round icon button with the current code as a tiny badge.
   Opens a small popover of native language names; choosing one fades the page and reloads in that language. */
export const LanguageButton = () => { const [open, setOpen] = useState(false), ref = useRef(null), first = useRef(null)
  useEffect(() => { if (!open) return; first.current?.focus()
    const k = e => { if (e.key === 'Escape') setOpen(false) }, c = e => { if (!ref.current?.contains(e.target)) setOpen(false) }
    addEventListener('keydown', k); addEventListener('pointerdown', c); return () => { removeEventListener('keydown', k); removeEventListener('pointerdown', c) } }, [open])
  const pick = id => { setOpen(false); if (id === LANG) return; document.documentElement.style.transition = 'opacity .25s'; document.documentElement.style.opacity = '0'; setTimeout(() => setLang(id), 220) }
  return <div ref={ref} className="relative shrink-0">
    <motion.button whileTap={{ scale: .9 }} onClick={() => setOpen(o => !o)} aria-label={tx("Change language")} aria-haspopup="menu" aria-expanded={open} className="relative w-12 h-12 rounded-full glass grid place-items-center text-plum">
      <Languages size={20} /><span className="absolute -bottom-0.5 -right-0.5 min-w-[22px] h-[18px] px-1 rounded-full bg-amethyst text-white text-[9px] font-extrabold grid place-items-center ring-2 ring-white uppercase">{LANG}</span>
    </motion.button>
    <AnimatePresence>{open && <motion.div role="menu" aria-label={tx("Change language")} initial={{ opacity: 0, y: -6, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: .96 }} transition={{ duration: .16 }}
      className="absolute right-0 top-14 z-40 w-48 glass !bg-white/95 rounded-3xl p-1.5 shadow-lg origin-top-right">
      {LANGS.map((l, n) => <button key={l.id} ref={n === 0 ? first : null} role="menuitemradio" aria-checked={LANG === l.id} lang={l.id} onClick={() => pick(l.id)}
        className={`w-full min-h-[44px] px-3 rounded-2xl flex items-center justify-between text-sm font-bold text-left ${LANG === l.id ? 'bg-[#F1ECFB] text-amethyst' : 'text-plum'}`}>
        <span>{l.name}</span>{LANG === l.id && <Check size={16} />}</button>)}
    </motion.div>}</AnimatePresence></div> }
