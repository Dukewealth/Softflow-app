import { tx } from '../i18n.js'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Share, Plus } from 'lucide-react'
export default function Install() {
  const [evt, setEvt] = useState(null); const [ios, setIos] = useState(false)
  const [hide, setHide] = useState(() => localStorage.getItem('sf-install-dismissed') === '1')
  useEffect(() => {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
    if (standalone) { setHide(true); return }
    const ua = navigator.userAgent, isIOS = /iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/crios|fxios/i.test(ua)
    setIos(isIOS || new URLSearchParams(location.search).has('ioshint'))
    const h = e => { e.preventDefault(); setEvt(e) }; addEventListener('beforeinstallprompt', h); return () => removeEventListener('beforeinstallprompt', h)
  }, [])
  const close = () => { setHide(true); localStorage.setItem('sf-install-dismissed', '1') }
  const show = !hide && (evt || ios)
  return <AnimatePresence>{show && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="glass fixed inset-x-3 bottom-[96px] z-40 max-w-[406px] mx-auto shadow-lg shadow-violet-200 rounded-3xl p-3.5 flex items-center gap-3">
    <img decoding="async" loading="lazy" src="/icon-192.png" alt="" className="w-11 h-11 rounded-2xl" />
    <div className="flex-1 min-w-0"><p className="text-sm font-bold text-plum">{tx("Make Softflow your home")}</p>
      {ios ? <p className="text-[11px] text-muted flex items-center flex-wrap gap-1">{tx("Tap")}{" "}<Share size={12} className="text-amethyst" />{" "}{tx("Share, then")}{" "}<Plus size={12} className="text-amethyst" />{" "}{tx("Add to Home Screen")}</p>
        : <p className="text-[11px] text-muted">{tx("Install for a calm, full-screen space.")}</p>}
      <a href="/install" onClick={e => { e.preventDefault(); history.pushState({}, '', '/install'); dispatchEvent(new PopStateEvent('popstate')) }} className="text-[11px] font-bold text-amethyst">{tx("All devices & QR →")}</a></div>
    {evt && <button onClick={async () => { evt.prompt(); await evt.userChoice; setEvt(null); close() }} className="h-11 px-4 rounded-full bg-amethyst text-white text-xs font-bold">{tx("Install")}</button>}
    <button onClick={close} aria-label={tx("Dismiss")} className="w-11 h-11 rounded-full grid place-items-center text-muted"><X size={16} /></button>
  </motion.div>}</AnimatePresence>
}
