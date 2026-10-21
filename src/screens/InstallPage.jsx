import { tx } from '../i18n.js'
import DOMPurify from 'dompurify'
import { shareNative } from '../native'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import QRCode from 'qrcode'
import { ArrowLeft, Copy, Check, Share2, Share, SquarePlus, MoreVertical, Download, Heart } from 'lucide-react'
import { IMG } from '../data'
import { stagger, rise } from '../components/ui'
import { InstallButton } from '../components/InstallKit'
const URL_ = 'https://softflow-olive.vercel.app'
const Step = ({ n, title, children }) => <div className="flex gap-3 items-start"><span className="w-7 h-7 rounded-full bg-white text-plum text-xs font-extrabold grid place-items-center shrink-0 shadow-sm">{n}</span><div><p className="text-sm font-bold text-plum">{title}</p><p className="text-xs text-muted mt-0.5 flex items-center flex-wrap gap-1">{children}</p></div></div>
export default function InstallPage() {
  const [svg, setSvg] = useState(''); const [copied, setCopied] = useState(false); const [evt, setEvt] = useState(null); const [installed, setInstalled] = useState(false)
  const os = /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'other'
  useEffect(() => {
    QRCode.toString(URL_, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#2A2438', light: '#00000000' } }).then(s => setSvg(DOMPurify.sanitize(s, { USE_PROFILES: { svg: true } })))
    const h = e => { e.preventDefault(); setEvt(e) }; addEventListener('beforeinstallprompt', h)
    const i = () => setInstalled(true); addEventListener('appinstalled', i)
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) setInstalled(true)
    return () => { removeEventListener('beforeinstallprompt', h); removeEventListener('appinstalled', i) }
  }, [])
  const copy = async () => { try { await navigator.clipboard.writeText(URL_) } catch { const t = document.createElement('textarea'); t.value = URL_; document.body.append(t); t.select(); document.execCommand('copy'); t.remove() } setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const share = async () => { if (!(await shareNative({ title: tx("Softflow"), text: tx("A gentle cycle & wellness companion. Come join me 💜"), url: URL_ }))) copy() }
  const back = () => { history.pushState({}, '', '/'); dispatchEvent(new PopStateEvent('popstate')) }
  return <motion.div variants={stagger} initial="hidden" animate="show">
    <motion.header variants={rise} className="flex items-center gap-3">
      <button onClick={back} aria-label={tx("Back")} className="w-12 h-12 rounded-full glass grid place-items-center text-plum"><ArrowLeft size={20} /></button>
      <p className="font-bold text-plum">{tx("Install Softflow")}</p></motion.header>
    <motion.h1 variants={rise} className="mt-5 text-[30px] leading-[1.1] font-extrabold tracking-tight text-plum">{tx("Carry your calm")}<br />{tx("on every phone")}</motion.h1>
    <motion.p variants={rise} className="text-sm text-muted mt-1.5">{tx("Free on iPhone and Android — install on as many devices as you like, and share it with the women you love.")}</motion.p>
    <motion.div variants={rise} className="relative mt-5 rounded-[32px] p-5 overflow-hidden border border-white/60 shadow-lg shadow-violet-200" style={{ background: 'linear-gradient(150deg,#C9B8F5E6,#F5CFF0E6)' }}>
      <div className="absolute -right-16 -top-16 w-52 h-52 rounded-full bg-white/25" />
      <div className="relative flex gap-4 items-center">
        <div className="glass !bg-white/85 rounded-3xl p-3 w-[150px] h-[150px] shrink-0 relative">
          <div className="w-full h-full [&_svg]:w-full [&_svg]:h-full" dangerouslySetInnerHTML={{ __html: svg }} aria-label={tx("QR code to Softflow")} role="img" />
          <img decoding="async" loading="lazy" src="/icon-192.png" alt="" className="absolute inset-0 m-auto w-9 h-9 rounded-xl ring-4 ring-white" /></div>
        <div className="min-w-0"><p className="font-extrabold text-plum text-[17px] leading-tight">{tx("Scan with your phone camera")}</p>
          <p className="text-[11px] text-plum/70 mt-1 break-all">{tx("softflow-olive.vercel.app")}</p>
          <div className="flex -space-x-2 mt-3">{IMG.avatars.slice(0, 4).map(a => <img decoding="async" loading="lazy" key={a} src={a} alt="" className="w-7 h-7 rounded-full ring-2 ring-white object-cover" />)}</div></div>
      </div>
      <div className="relative flex gap-2 mt-4">
        <motion.button whileTap={{ scale: .95 }} onClick={copy} className="flex-1 h-12 rounded-full bg-white/90 text-plum text-sm font-bold flex items-center justify-center gap-2">{copied ? <><Check size={16} />{tx("Copied")}</> : <><Copy size={16} />{tx("Copy link")}</>}</motion.button>
        <motion.button whileTap={{ scale: .95 }} onClick={share} className="flex-1 h-12 rounded-full bg-amethyst text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-violet-300"><Share2 size={16} />{tx("Share")}</motion.button>
      </div>
    </motion.div>
    <motion.div variants={rise} className="mt-3"><InstallButton /></motion.div>
    <motion.div variants={rise} className={`glass rounded-[28px] p-4 mt-4 ${os === 'ios' ? 'ring-2 ring-amethyst/40' : ''}`}>
      <div className="flex items-center justify-between mb-3"><p className="font-extrabold text-plum">{tx("iPhone & iPad")}</p><span className="text-[10px] font-bold bg-white/80 px-2.5 py-1 rounded-full text-plum">{tx("Safari")}</span></div>
      <div className="space-y-3"><Step n="1" title={tx("Open in Safari")}>{tx("Scan the code or open the link in Safari.")}</Step>
        <Step n="2" title={tx("Tap Share")}>{tx("Tap")}{" "}<Share size={13} className="text-amethyst" />{" "}{tx("in the toolbar.")}</Step>
        <Step n="3" title={tx("Add to Home Screen")}>{tx("Scroll and tap")}{" "}<SquarePlus size={13} className="text-amethyst" />{" "}{tx("Add to Home Screen, then Add.")}</Step></div>
    </motion.div>
    <motion.div variants={rise} className={`glass rounded-[28px] p-4 mt-3 ${os === 'android' ? 'ring-2 ring-amethyst/40' : ''}`}>
      <div className="flex items-center justify-between mb-3"><p className="font-extrabold text-plum">{tx("Android")}</p><span className="text-[10px] font-bold bg-white/80 px-2.5 py-1 rounded-full text-plum">{tx("Chrome")}</span></div>
      <div className="space-y-3"><Step n="1" title={tx("Open in Chrome")}>{tx("Scan the code or open the link.")}</Step>
        <Step n="2" title={tx("Tap Install app")}>{tx("Use the install banner, or tap")}{" "}<MoreVertical size={13} className="text-amethyst" />{" "}{tx("menu → Install app.")}</Step>
        <Step n="3" title={tx("Confirm Install")}>{tx("Softflow appears in your app drawer and home screen.")}</Step></div>
    </motion.div>
    <motion.p variants={rise} className="text-[11px] text-muted text-center mt-4 px-4">{tx("Your check-ins stay on each device. Softflow works offline once installed.")}</motion.p>
  </motion.div>
}
