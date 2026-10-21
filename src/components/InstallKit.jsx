import { tx } from '../i18n.js'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Share, SquarePlus, MoreVertical, Download, Heart, X, Copy, Check, Compass, MonitorDown } from 'lucide-react'
import { Sheet } from './LogSheets'
import { Card, IconMark, PrimaryButton, Tag, TINT, rise, stagger } from './ui'
import { useInstall } from '../install'

const URL_ = 'https://softflow-olive.vercel.app'
// small illustrated "screens" for each step, built from design-system pieces
const Mock = ({ children, tint = TINT.lav }) => <div aria-hidden className="h-[86px] rounded-2xl overflow-hidden relative flex items-end justify-center" style={{ background: tint }}>{children}</div>
const Toolbar = ({ hi }) => <div className="w-full glass !rounded-none !rounded-t-2xl mx-3 h-11 flex items-center justify-around text-muted">
  <span className="w-4 h-1 rounded bg-plum/20" /><span className={`w-9 h-9 rounded-full grid place-items-center ${hi ? 'bg-amethyst text-white ring-4 ring-white' : ''}`}><Share size={17} /></span><span className="w-4 h-1 rounded bg-plum/20" /></div>
const ShareRow = () => <div className="w-[86%] mb-3 glass !bg-white/95 rounded-2xl h-12 px-3 flex items-center justify-between text-plum text-[13px] font-semibold ring-2 ring-amethyst">{tx("Add to Home Screen")}<SquarePlus size={18} className="text-amethyst" /></div>
const AddBar = () => <div className="w-[86%] mb-3 flex flex-col gap-1.5"><div className="glass !bg-white/95 rounded-2xl h-10 px-3 flex items-center gap-2"><img src="/icon-192.png" alt="" className="w-6 h-6 rounded-lg" /><span className="text-[12px] font-bold text-plum flex-1">{tx("Softflow")}</span><span className="text-[12px] font-bold text-white bg-amethyst rounded-full px-3 py-1">{tx("Add")}</span></div></div>
const Steps = ({ items }) => <ol className="flex flex-col gap-2.5">{items.map(([t, d, m], i) => <li key={i}><Card className="p-3"><div className="flex gap-3 items-start mb-2.5">
  <span className="w-7 h-7 rounded-full bg-lav text-amethyst text-xs font-extrabold grid place-items-center shrink-0">{i + 1}</span><div><p className="text-sm font-bold text-plum">{t}</p><p className="text-[12px] text-muted leading-snug">{d}</p></div></div>{m}</Card></li>)}</ol>

function CopyLink() {
  const [ok, setOk] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(URL_) } catch { const t = document.createElement('textarea'); t.value = URL_; document.body.append(t); t.select(); document.execCommand('copy'); t.remove() } setOk(true); setTimeout(() => setOk(false), 1800) }
  return <PrimaryButton onClick={copy} className="w-full flex items-center justify-center gap-2">{ok ? <><Check size={16} />{tx("Link copied")}</> : <><Copy size={16} />{tx("Copy link")}</>}</PrimaryButton>
}
const IOS_STEPS = (where) => [
  [tx("Tap Share"), where, <Mock><Toolbar hi /></Mock>],
  [tx("Tap “Add to Home Screen”"), tx("Scroll down the share menu if you don’t see it straight away."), <Mock tint={TINT.pink}><ShareRow /></Mock>],
  [tx("Tap Add"), tx("Softflow appears on your Home Screen and opens full screen, even offline."), <Mock tint={TINT.sage}><AddBar /></Mock>]]
export function InstallSheet({ kind, onClose }) {
  const body = {
    'ios-safari': { title: tx("Add Softflow to your iPhone"), sub: tx("Three taps in Safari"), el: <Steps items={IOS_STEPS('The square with an arrow, at the bottom of Safari (top on iPad).')} /> },
    'ios-other': { title: tx("Add Softflow to your iPhone"), sub: tx("Works in Chrome and Edge on iOS 16.4+"), el: <Steps items={IOS_STEPS('In Chrome, it’s the share icon in the address bar. If you can’t find it, open this page in Safari.')} /> },
    'ios-old': { title: tx("Open in Safari to install"), sub: tx("This browser can’t add apps on your iOS version"), el: <OpenSafari /> },
    'inapp': { title: tx("Open in your browser to install"), sub: tx("Apps like Instagram and WhatsApp can’t install websites"), el: <OpenSafari inapp /> },
    'desktop': { title: tx("Install Softflow"), sub: tx("From your browser menu"), el: <Steps items={[[tx("Open the browser menu"), tx("In Chrome or Edge, look for the install icon in the address bar, or open the ⋮ menu."), <Mock><div className="mb-5 glass rounded-full h-10 px-4 flex items-center gap-2 text-plum text-[12px] font-semibold"><MonitorDown size={16} className="text-amethyst" />{tx("Install Softflow…")}</div></Mock>], [tx("Choose Install"), tx("Safari on Mac: File → Add to Dock. Firefox can’t install apps, so open the link in Chrome or Edge."), null]]} /> },
    'android': { title: tx("Install Softflow"), sub: tx("From the Chrome menu"), el: <Steps items={[['Tap the ⋮ menu', 'Top-right corner of Chrome.', <Mock><div className="mb-5 glass rounded-2xl h-10 px-4 flex items-center gap-2 text-plum text-[12px] font-semibold"><MoreVertical size={16} className="text-amethyst" />{tx("Menu")}</div></Mock>], ['Tap “Install app” or “Add to Home screen”', 'Then confirm. Softflow joins your app drawer.', <Mock tint={TINT.sage}><AddBar /></Mock>]]} /> },
  }[kind]
  return createPortal(<AnimatePresence>{body && <Sheet key="i" title={body.title} sub={body.sub} onClose={onClose} footer={<PrimaryButton onClick={onClose} className="w-full">{tx("Got it")}</PrimaryButton>}><motion.div variants={stagger} initial="hidden" animate="show">{body.el}</motion.div><p className="text-[11px] text-muted text-center mt-3">{tx("Free, private, no app store needed.")}</p></Sheet>}</AnimatePresence>, document.body)
}
function OpenSafari({ inapp }) {
  return <div className="flex flex-col gap-2.5">
    <Card className="p-3"><div className="flex gap-3 items-start mb-2.5"><span className="w-7 h-7 rounded-full bg-lav text-amethyst text-xs font-extrabold grid place-items-center shrink-0">1</span><div><p className="text-sm font-bold text-plum">{inapp ? tx("Tap ⋯ or the share icon") : tx("Copy the link")}</p>
      <p className="text-[12px] text-muted leading-snug">{inapp ? tx("Then choose “Open in Safari” (iPhone) or “Open in Chrome” (Android). Or copy the link below.") : tx("Then open Safari and paste it into the address bar.")}</p></div></div>
      <Mock><div className="mb-4 glass !bg-white/95 rounded-2xl h-11 px-4 flex items-center gap-2 text-plum text-[13px] font-semibold ring-2 ring-amethyst"><Compass size={17} className="text-amethyst" />{tx("Open in Safari")}</div></Mock></Card>
    <Card className="p-3"><div className="flex gap-3 items-start"><span className="w-7 h-7 rounded-full bg-lav text-amethyst text-xs font-extrabold grid place-items-center shrink-0">2</span><div><p className="text-sm font-bold text-plum">{tx("Then Share → Add to Home Screen")}</p><p className="text-[12px] text-muted leading-snug">{tx("Three taps, and Softflow lives on your Home Screen.")}</p></div></div></Card>
    <CopyLink />
  </div>
}
// one hook for every install entry point: native prompt when we have it, otherwise the right guide
export function useInstallFlow() {
  const ins = useInstall(); const [sheet, setSheet] = useState(null)
  const start = async () => { if (ins.canPrompt) { await ins.prompt(); return } setSheet(ins.plat) }
  return { ...ins, start, ui: sheet && <InstallSheet kind={sheet} onClose={() => setSheet(null)} /> }
}
export function InstallButton({ className = '' }) {
  const f = useInstallFlow()
  if (f.installed) return <div className={`w-full h-14 rounded-full font-bold flex items-center justify-center gap-2 text-plum ${className}`} style={{ background: TINT.sage }}><Heart size={18} className="fill-current" />{tx("Softflow is on this device")}</div>
  return <><PrimaryButton onClick={f.start} className={`w-full !h-14 flex items-center justify-center gap-2 ${className}`}><Download size={18} />{tx("Install Softflow")}</PrimaryButton>{f.ui}</>
}
export function InstallCard() {
  const f = useInstallFlow(); const [hide, setHide] = useState(() => localStorage.getItem('sf-install-card') === '0')
  if (f.installed || hide) return null
  const close = () => { localStorage.setItem('sf-install-card', '0'); setHide(true) }
  const ios = f.plat.startsWith('ios') || f.plat === 'inapp'
  return <motion.div variants={rise}><Card className="p-3 mt-3 flex items-center gap-3">
    <img src="/icon-192.png" alt="" width="44" height="44" className="w-11 h-11 rounded-2xl" />
    <div className="flex-1 min-w-0"><p className="text-sm font-bold text-plum">{tx("Keep Softflow on your home screen")}</p><p className="text-[11px] text-muted">{ios ? tx("Full screen, offline, one tap away") : tx("Opens like an app, works offline")}</p></div>
    <motion.button whileTap={{ scale: .95 }} onClick={f.start} className="h-11 px-4 rounded-full bg-amethyst text-white text-xs font-bold shadow-md shadow-violet-300">{tx("Install")}</motion.button>
    <button onClick={close} aria-label={tx("Dismiss install suggestion")} className="w-11 h-11 -ml-1 rounded-full grid place-items-center text-muted"><X size={16} /></button>
  </Card>{f.ui}</motion.div>
}
export function InstallRow() {
  const f = useInstallFlow()
  return <><motion.button variants={rise} whileTap={{ scale: .98 }} onClick={f.installed ? undefined : f.start} disabled={f.installed} className="block w-full text-left"><Card className="p-3.5 flex items-center gap-3">
    <IconMark tint={TINT.sage}><Download size={22} className="text-amethyst" /></IconMark>
    <div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{f.installed ? tx("Softflow is installed") : tx("Install Softflow")}</p><p className="text-[12px] text-muted leading-snug">{f.installed ? tx("You’re using the app version 💜") : tx("Add it to your home screen. Free, private, offline.")}</p></div>
    {!f.installed && <Tag>{tx("Install")}</Tag>}</Card></motion.button>{f.ui}</>
}
