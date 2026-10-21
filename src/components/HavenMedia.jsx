import { tx } from '../i18n.js'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'framer-motion'
import { Play, Pause, SkipBack, SkipForward, Heart } from 'lucide-react'
import { IMG } from '../data'
import { Card } from '../components/ui'
import { createSoundscape } from '../audio'
import { QUOTES, todayIndex } from '../quotes'
const TRACKS = [{ name: tx("Soft Rain"), sub: tx("Pink noise · rainfall"), type: 'rain' }, { name: tx("Ocean Breath"), sub: tx("Slow swelling waves"), type: 'ocean' }, { name: tx("Warm Hum"), sub: tx("Low drone · 432Hz"), type: 'drone' }]
export function VinylPlayer() {
  const [play, setPlay] = useState(false); const [ti, setTi] = useState(0); const [fav, setFav] = useState(false)
  const snd = useRef(null); const spin = useAnimationControls(); 
  useEffect(() => () => snd.current?.stop(), [])
  useEffect(() => { if (play) spin.start({ rotate: [0, 360], transition: { repeat: Infinity, ease: 'linear', duration: 6 } }); else spin.stop() }, [play])
  function start(i) { snd.current?.stop(); snd.current = createSoundscape(TRACKS[i].type); snd.current.start() }
  function toggle() { if (play) { snd.current?.stop(); snd.current = null; setPlay(false) } else { start(ti); setPlay(true) } }
  function skip(d) { const n = (ti + d + TRACKS.length) % TRACKS.length; setTi(n); if (play) start(n) }
  const tr = TRACKS[ti]
  return (
    <Card className="p-5 !bg-[#E4D8FF]/60 relative overflow-hidden">
      <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-[#DCD2F4]" />
      <div className="relative flex justify-center py-2">
        <motion.div animate={spin} className="w-[210px] h-[210px] rounded-full shadow-xl grid place-items-center"
          style={{ background: 'repeating-radial-gradient(circle at center,#1f1a2b 0 2px,#2a2438 2px 4px)' }}>
          <div className="w-[92px] h-[92px] rounded-full overflow-hidden ring-4 ring-[#3a3249] relative">
            <img decoding="async" loading="lazy" src={IMG.vinyl} alt={tx("Smiling woman")} className="w-full h-full object-cover" />
            <span className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-lav" /></div>
        </motion.div>
        <motion.div animate={{ rotate: play ? 22 : 0 }} style={{ originX: '90%', originY: '10%' }} className="absolute right-2 top-0 w-2 h-28 bg-white rounded-full shadow" />
      </div>
      <div className="relative flex items-center justify-between mt-4">
        <AnimatePresence mode="wait"><motion.div key={ti} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
          <p className="font-bold text-plum text-lg">{tr.name}</p><p className="text-xs text-muted">{tr.sub}</p></motion.div></AnimatePresence>
        <button onClick={() => setFav(!fav)} aria-label={tx("Favourite")} className="w-11 h-11 rounded-full bg-white grid place-items-center"><Heart size={18} className={fav ? 'fill-[#C2416B] text-[#C2416B]' : 'text-plum'} /></button>
      </div>
      <div className="relative flex gap-1 items-end h-6 mt-3">{Array.from({ length: 32 }).map((_, i) =>
        <motion.span key={i} className="flex-1 rounded-full bg-amethyst/60" animate={{ height: play ? [4, 6 + ((i * 37) % 18), 4] : 4 }} transition={{ repeat: Infinity, duration: .9 + (i % 5) * .15 }} />)}</div>
      <div className="relative flex items-center gap-3 mt-4">
        <button onClick={() => skip(-1)} aria-label={tx("Previous")} className="flex-1 h-14 rounded-full bg-white/80 border border-white shadow-sm grid place-items-center text-plum"><SkipBack size={20} /></button>
        <motion.button whileTap={{ scale: .93 }} onClick={toggle} aria-label={play ? tx("Pause") : tx("Play")} className="flex-[1.3] h-14 rounded-full bg-amethyst text-white grid place-items-center shadow-lg shadow-violet-300">{play ? <Pause size={22} /> : <Play size={22} />}</motion.button>
        <button onClick={() => skip(1)} aria-label={tx("Next")} className="flex-1 h-14 rounded-full bg-white/80 border border-white shadow-sm grid place-items-center text-plum"><SkipForward size={20} /></button>
      </div>
    </Card>)
}
export function QuoteCard() {
  const [qi, setQi] = useState(todayIndex); const q = QUOTES[qi]
  return (
    <Card className="p-5 !bg-[#D7F2E1]/70 cursor-pointer select-none" onClick={() => setQi(i => (i + 1) % QUOTES.length)} whileTap={{ scale: .98 }}>
      <div className="flex justify-between items-start"><svg width="34" height="26" viewBox="0 0 34 26"><path d="M2 26V15C2 7 6 2 14 1v5c-4 1-6 4-6 8h6v12H2Zm18 0V15c0-8 4-13 12-14v5c-4 1-6 4-6 8h6v12H20Z" fill="#86D8A8"/></svg><span className="text-[10px] font-bold text-plum/75">{tx("Tap for another")}</span></div>
      <AnimatePresence mode="wait"><motion.div key={qi} initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}>
        <p className="font-serif text-[21px] leading-snug text-plum mt-3 italic">“{q.q}”</p>
        <p className="text-xs text-muted mt-3">{q.a ? <>— {q.a}{q.s && <span className="italic">, {q.s}</span>}</> : tx("— a note from us to you")}</p></motion.div></AnimatePresence>
    </Card>)
}
