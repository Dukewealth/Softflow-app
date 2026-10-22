import { NATIVE_ICON, WEB_ICON } from './notifyIcon.js'
// Welcome: a one-time notification ~90 s after onboarding (native, permission granted), else a one-time Home card
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, X, BellRing } from 'lucide-react'
import { initialWelcome, decideWelcome, webDue, welcomeNote, welcomeCard, welcomeAsk, WELCOME_KEY, WELCOME_ROUTE } from './welcome.js'
import { isNative, notifyPermission } from './native'
import { askPermission } from './notifyClient'
import { useCycle } from './cycle'
import { Card, IconMark, PrimaryButton, TINT, rise } from './components/ui'
// decided at module load, i.e. before onboarding can mark her as onboarded
let W = typeof localStorage === 'undefined' ? { state: 'legacy' } : initialWelcome(localStorage)
const save = w => { W = w; try { localStorage.setItem(WELCOME_KEY, JSON.stringify(w)) } catch {}; dispatchEvent(new CustomEvent('sf-store', { detail: WELCOME_KEY })) }
export const readWelcome = () => W
function useWelcome() { const [w, setW] = useState(W)
  useEffect(() => { const h = e => e.detail === WELCOME_KEY && setW(W); addEventListener('sf-store', h); return () => removeEventListener('sf-store', h) }, []); return w }
let running = false, timer = 0
if (typeof navigator !== 'undefined') navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.type === 'sf-go' && typeof e.data.route === 'string') dispatchEvent(new CustomEvent('sf-go', { detail: e.data.route })) })
// web: show via the service worker registration (works on Android Chrome, where `new Notification` is not allowed), once
async function showWebWelcome(name) {
  if (!webDue(W) || typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  save({ ...W, webShown: true }); const n = welcomeNote(name)
  try { const reg = await navigator.serviceWorker?.ready; if (reg?.showNotification) return await reg.showNotification(n.title, { body: n.body, ...WEB_ICON, tag: 'sf-welcome', data: { route: n.route } }) } catch {}
  try { const x = new Notification(n.title, { body: n.body, ...WEB_ICON, tag: 'sf-welcome' }); x.onclick = () => { focus(); dispatchEvent(new CustomEvent('sf-go', { detail: n.route })); x.close() } } catch {}
}
function webTimer(name) { if (isNative || timer || !webDue(W)) return; timer = setTimeout(() => showWebWelcome(name), Math.max(0, W.webAt - Date.now())) }
// mounted in the main app (after onboarding, or on first open if there was none)
const canAsk = () => isNative || (typeof Notification !== 'undefined' && Notification.permission !== 'denied' && !!navigator.serviceWorker)
// mounted in the main app (after onboarding, or on first open if there was none): warm pre-prompt → system dialog (on her tap) → system notification
export function WelcomeManager() {
  const name = useCycle().profile.name, w = useWelcome(), [ask, setAsk] = useState(false)
  const decide = async granted => { if (W.state !== 'new' || running) return; running = true
    const next = decideWelcome(W, { native: isNative, granted })
    if (next.state === 'scheduled') { try { const { LocalNotifications } = await import('@capacitor/local-notifications'); const n = welcomeNote(name)
      await LocalNotifications.schedule({ notifications: [{ id: n.id, title: n.title, body: n.body, extra: { route: n.route }, schedule: { at: new Date(next.at), allowWhileIdle: true }, ...NATIVE_ICON, isExactNotification: false }] }); save(next) } catch { save({ state: 'card' }) } }
    else save(next)
    webTimer(name) }
  useEffect(() => { if (W.state !== 'new') return
    ;(async () => { if (!canAsk()) return decide(false)
      const already = isNative ? (await notifyPermission()) === 'granted' : Notification.permission === 'granted'
      if (already) { await askPermission(); return decide(true) }
      setTimeout(() => setAsk(true), 900) })() }, [])
  useEffect(() => { if (!isNative) webTimer(name) }, [w.state])
  if (!ask || w.state !== 'new') return null
  const t = welcomeAsk(name)
  const yes = async () => { setAsk(false); const ok = await askPermission(); decide(ok) }, no = () => { setAsk(false); decide(false) }
  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-plum/30 p-3" role="dialog" aria-modal="true" aria-labelledby="sf-ask-t" id="notify-ask">
    <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-md"><Card className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex items-start gap-3"><IconMark tint={TINT.pink}><BellRing size={22} className="text-amethyst" /></IconMark>
        <div className="flex-1 min-w-0"><p id="sf-ask-t" className="font-bold text-plum text-[15px]">{t.title}</p><p className="text-[12.5px] text-muted leading-snug mt-1">{t.body}</p></div></div>
      <PrimaryButton onClick={yes} className="!h-12 w-full mt-4">{t.yes}</PrimaryButton>
      <button onClick={no} className="h-11 w-full mt-1 text-[13px] font-semibold text-muted">{t.no}</button>
    </Card></motion.div></div>
}
export function WelcomeCard() {
  const w = useWelcome(), name = useCycle().profile.name; if (w.state !== 'card') return null
  const t = welcomeCard(name), done = () => save({ state: 'done' })
  return <motion.div variants={rise} initial="hidden" animate="show"><Card className="p-3.5 mt-3" id="welcome">
    <div className="flex items-start gap-3"><IconMark tint={TINT.pink}><Heart size={22} className="text-amethyst" /></IconMark>
      <div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{t.title}</p><p className="text-[12px] text-muted leading-snug mt-0.5">{t.body}</p></div>
      <button onClick={done} aria-label={t.close} className="w-11 h-11 -mt-1.5 -mr-1.5 rounded-full grid place-items-center text-muted shrink-0"><X size={18} /></button></div>
    <PrimaryButton onClick={() => { done(); dispatchEvent(new CustomEvent('sf-go', { detail: WELCOME_ROUTE })) }} className="!h-11 w-full mt-3">{t.cta}</PrimaryButton>
  </Card></motion.div>
}
