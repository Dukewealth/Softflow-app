import { tx } from '../i18n.js'
import { useEffect, useState } from 'react'
import { WORD, BLOBS, CARD, HERO } from './brand'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useName } from '../cycle'

// shown once per session on launch; tap anywhere to skip
export const DROP = 'M50 24C50 24 31 46 31 60a19 19 0 0 0 38 0C69 46 50 24 50 24Z'
const shouldShow = () => { try { return location.pathname === '/' && !sessionStorage.getItem('sf-intro') } catch { return false } }
const spring = { type: 'spring', stiffness: 170, damping: 22 }

export function LogoMark({ size = 96, draw = true }) {
  const t = d => draw ? { duration: .7, delay: d, ease: [.65, 0, .35, 1] } : { duration: 0 }
  return <motion.svg width={size} height={size} viewBox="0 0 100 100" aria-hidden
    initial={draw ? { scale: .82, opacity: 0, filter: 'blur(10px)' } : false} animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }} transition={{ ...spring, delay: .05 }}>
    <rect x="2" y="2" width="96" height="96" rx="28" fill="#6633D1" />
    <motion.circle cx="50" cy="52" r="33" fill="#E9E3F7" initial={draw ? { scale: .6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: .25 }} style={{ originX: '50px', originY: '52px' }} />
    <motion.path d={DROP} fill="none" stroke="#6633D1" strokeWidth="4" strokeLinejoin="round" initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={t(.4)} />
    <motion.path d={DROP} fill="#6633D1" initial={draw ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: .35, delay: draw ? 1 : 0 }} />
  </motion.svg>
}

export default function Intro() {
  const [on, setOn] = useState(shouldShow); const reduce = useReducedMotion(); const name = useName()
  const done = () => { try { sessionStorage.setItem('sf-intro', '1') } catch {} setOn(false) }
  useEffect(() => { if (!on) return; const t = setTimeout(done, reduce ? 900 : 2200); return () => clearTimeout(t) }, [on])
  const h = new Date().getHours(), hello = h < 12 ? tx("Good morning") : h < 18 ? tx("Good afternoon") : tx("Good evening")
  const word = 'Softflow'.split('')
  return <AnimatePresence>{on && <motion.div key="intro" role="dialog" aria-label={tx("Welcome to Softflow")} onClick={done}
    className="fixed inset-0 z-[200] grid place-items-center bg-base overflow-hidden cursor-pointer select-none"
    initial={false} exit={reduce ? { opacity: 0, transition: { duration: .2 } } : { opacity: 0, scale: 1.04, filter: 'blur(8px)', transition: { duration: .45, ease: [.4, 0, .2, 1] } }}>
    {/* aurora backdrop: the same soft blobs as Home, drifting */}
    {BLOBS.map(([c, x, y, s], i) =>
      <motion.span key={c} className="absolute rounded-full" style={{ filter: 'blur(64px)', background: c, left: x, top: y, width: s, height: s }}
        animate={reduce ? {} : { x: [0, i % 2 ? -24 : 24, 0], y: [0, i % 2 ? 18 : -18, 0], scale: [1, 1.08, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />)}
    {/* first frame is static and identical to #boot in index.html and the iOS splash PNGs */}
    <div style={HERO}>
      <div style={CARD}><LogoMark size={88} draw={false} /></div>
      <h1 aria-label={tx("Softflow")} style={{ marginTop: 24, lineHeight: 0 }}><svg width={WORD.w} height={WORD.h} viewBox={`0 0 ${WORD.vw} ${WORD.vh}`} aria-hidden>
        {WORD.paths.map((d, i) => <motion.path key={i} d={d} fill="#2A2438" animate={reduce ? {} : { y: [0, -120, 0] }} transition={{ duration: .5, delay: .5 + i * .04, ease: 'easeInOut' }} />)}</svg></h1>
    </div>
    <div className="absolute inset-x-0 flex flex-col items-center text-center px-8" style={{ top: 'calc(50% + 83px)' }}>
      <motion.p className="text-[15px] font-semibold text-plum" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: .75 }}>{hello}, {name} 💜</motion.p>
      <motion.p className="mt-1 text-[13px] text-muted" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: .9 }}>{tx("Your gentle space is ready.")}</motion.p>
      <motion.span className="mt-8 h-1 w-24 rounded-full bg-lav overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .3 }}>
        <motion.span className="block h-full bg-amethyst rounded-full" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: reduce ? .8 : 2, ease: 'linear' }} /></motion.span>
    </div>
    <motion.span className="absolute bottom-8 inset-x-0 text-center text-[11px] text-muted" style={{ marginBottom: 'env(safe-area-inset-bottom)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6 }}>{tx("Tap to begin")}</motion.span>
  </motion.div>}</AnimatePresence>
}
