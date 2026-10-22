import { tx, LANG } from '../i18n.js'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, List, Minus, Plus, Sun, Coffee } from 'lucide-react'

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const THEMES = { soft: { bg: '#F5F3F8', name: tx("Soft"), icon: Sun }, warm: { bg: '#FDF1DC', name: tx("Warm"), icon: Coffee } }
export default function Reader({ b, onClose }) {
  const [chs, setChs] = useState(null), [err, setErr] = useState(false), [tr, setTr] = useState(false)
  const saved = load('sf-read', {})[b.id] || { ch: 0, y: 0, pct: 0 }
  const [ch, setCh] = useState(saved.ch), [toc, setToc] = useState(false)
  const [pref, setPref] = useState(() => load('sf-reader', { size: 18, theme: 'warm' }))
  const box = useRef(null), first = useRef(true)
  useEffect(() => { (LANG !== 'en' ? fetch(`/books/${b.id}.${LANG}.json`).then(r => { if (!r.ok) throw 0; setTr(true); return r }).catch(() => fetch(`/books/${b.id}.json`)) : fetch(`/books/${b.id}.json`)).then(r => r.ok ? r.json() : Promise.reject()).then(d => { if (!Array.isArray(d)) throw 0; setChs(d.slice(0, 500).filter(c => c && typeof c.t === 'string' && Array.isArray(c.p)).map(c => ({ t: c.t.slice(0, 200), p: c.p.filter(x => typeof x === 'string') }))) }).catch(() => setErr(true)) }, [b.id])
  useEffect(() => { localStorage.setItem('sf-reader', JSON.stringify(pref)) }, [pref])
  useEffect(() => { const h = document.body.style; h.overflow = 'hidden'; return () => { h.overflow = '' } }, [])
  useEffect(() => { if (!chs || !box.current) return; const el = box.current
    if (first.current) { first.current = false; requestAnimationFrame(() => { el.scrollTop = saved.y * (el.scrollHeight - el.clientHeight) }) } else el.scrollTop = 0 }, [chs, ch])
  const save = () => { const el = box.current; if (!el || !chs) return; const y = el.scrollHeight > el.clientHeight ? el.scrollTop / (el.scrollHeight - el.clientHeight) : 1
    const all = load('sf-read', {}); all[b.id] = { ch, y, pct: Math.min(1, (ch + y) / chs.length), at: Date.now() }; localStorage.setItem('sf-read', JSON.stringify(all)) }
  useEffect(save, [ch, chs])
  const go = n => { if (!chs || n < 0 || n >= chs.length) return; setCh(n); setToc(false) }
  const th = THEMES[pref.theme], c = chs?.[ch]
  return <motion.div role="dialog" aria-modal="true" aria-label={tx("Reading {0}", [b.t])} className="fixed inset-0 z-[120] max-w-[430px] tab:max-w-[720px] mx-auto flex flex-col" style={{ background: th.bg }}
    initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
    <header className="glass !rounded-none flex items-center gap-2 px-3 pb-2" style={{ paddingTop: 'calc(.5rem + env(safe-area-inset-top))' }}>
      <button onClick={() => { save(); onClose() }} aria-label={tx("Close reader")} className="w-11 h-11 rounded-full glass grid place-items-center text-plum"><X size={18} /></button>
      <div className="flex-1 min-w-0 text-center"><p className="text-[13px] font-extrabold text-plum truncate">{b.t}</p><p className="text-[11px] text-muted truncate">{c ? c.t : tx("Opening…")}</p></div>
      <button onClick={() => setToc(t => !t)} aria-label={tx("Chapters")} aria-expanded={toc} className="w-11 h-11 rounded-full glass grid place-items-center text-plum"><List size={18} /></button>
    </header>
    <div className="flex items-center gap-2 px-3 py-2">
      <div className="flex glass rounded-full p-1" role="group" aria-label={tx("Text size")}>
        <button onClick={() => setPref(p => ({ ...p, size: Math.max(14, p.size - 1) }))} aria-label={tx("Smaller text")} className="w-10 h-10 rounded-full grid place-items-center text-plum"><Minus size={16} /></button>
        <span className="w-10 grid place-items-center text-[12px] font-bold text-plum tabular-nums">{pref.size}</span>
        <button onClick={() => setPref(p => ({ ...p, size: Math.min(26, p.size + 1) }))} aria-label={tx("Larger text")} className="w-10 h-10 rounded-full grid place-items-center text-plum"><Plus size={16} /></button></div>
      <div className="flex glass rounded-full p-1 ml-auto" role="group" aria-label={tx("Reading theme")}>{Object.entries(THEMES).map(([k, t]) => { const I = t.icon; return <button key={k} aria-pressed={pref.theme === k} onClick={() => setPref(p => ({ ...p, theme: k }))}
        className={`h-10 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 ${pref.theme === k ? 'bg-amethyst text-white' : 'text-plum'}`}><I size={14} />{t.name}</button> })}</div>
    </div>
    <div ref={box} onScroll={() => { clearTimeout(box.t); box.t = setTimeout(save, 250) }} className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8">
      {err && <p className="text-sm text-plum mt-8 text-center">{tx("This book needs a connection the first time you open it. Once opened, it stays available offline.")}</p>}
      {!chs && !err && <div className="space-y-3 mt-6">{[0, 1, 2, 3].map(i => <div key={i} className="h-4 rounded-full bg-plum/10" style={{ width: `${90 - i * 12}%` }} />)}</div>}
      {c && LANG !== 'en' && !tr && <p lang={LANG} className="text-[12px] text-muted mt-3 mb-1 rounded-2xl bg-white/60 px-3 py-2">{tx("This free classic is only available in its original English edition.")}</p>}
      {c && <article lang={LANG !== 'en' && !tr ? 'en' : undefined} className="mt-2"><h2 className="font-serif text-[26px] text-plum leading-tight mb-4">{c.t}</h2>
        {c.p.map((p, i) => <p key={i} className="font-serif text-plum mb-4" style={{ fontSize: pref.size, lineHeight: 1.65 }}>{p}</p>)}
        <div className="flex items-center gap-2 mt-6">
          <button onClick={() => go(ch - 1)} disabled={!ch} className="flex-1 h-12 rounded-full glass text-plum text-sm font-bold flex items-center justify-center gap-1 disabled:opacity-30"><ChevronLeft size={16} />{tx("Previous")}</button>
          <button onClick={() => go(ch + 1)} disabled={ch === chs.length - 1} className="flex-1 h-12 rounded-full bg-amethyst text-white text-sm font-bold flex items-center justify-center gap-1 shadow-md shadow-violet-300 disabled:opacity-30">{tx("Next")}<ChevronRight size={16} /></button></div>
        <p className="text-[11px] text-muted text-center mt-3">{tx("Chapter {0} of {1}", [ch + 1, chs.length])}</p></article>}
    </div>
    <AnimatePresence>{toc && chs && <motion.nav aria-label={tx("Chapters")} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className="absolute left-3 right-3 top-[124px] bottom-6 glass !bg-white/95 rounded-3xl p-2 overflow-y-auto overscroll-contain">
      {chs.map((x, i) => <button key={i} onClick={() => go(i)} aria-current={i === ch} className={`w-full min-h-[48px] rounded-2xl px-3 text-left text-[14px] flex items-center gap-3 ${i === ch ? 'bg-lav font-bold text-plum' : 'text-plum'}`}>
        <span className="w-7 text-[11px] text-muted tabular-nums">{i + 1}</span>{x.t}</button>)}</motion.nav>}</AnimatePresence>
  </motion.div>
}
