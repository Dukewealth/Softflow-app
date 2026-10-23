import { NATIVE_ICON, WEB_ICON } from './notifyIcon.js'
import { tx } from './i18n.js'
// Daily check-ins: prefs (v2, on by default), scheduling (native) / best-effort notes while open (web), Profile settings and the Home permission invite
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, BellRing, Smartphone } from 'lucide-react'
import { useCycle, keyOf } from './cycle'
import { plan, compose, phaseOn, dayNum, migratePrefs, DAYS_AHEAD, DEFAULT_PREFS } from './notify.js'
import { isNative, platformName, scheduleDailyNative, askNotifyNative, notifyPermission, onResume } from './native'
import { readWelcome } from './welcomeClient'
import { welcomeAvoid } from './welcome.js'
import { syncPush, pushActive, pushSupported } from './pushClient.js'
import { Card, IconMark, PrimaryButton, TINT, rise } from './components/ui'
const KEY = 'sf-notify', SHOWN = 'sf-notify-shown'
const read = () => { let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY) || 'null') } catch {}
  const p = migratePrefs(raw); if (!raw || raw.v !== p.v) { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch {} } return p }
export function useNotifyPrefs() {
  const [p, setP] = useState(read)
  useEffect(() => { const h = e => e.detail === KEY && setP(read()); addEventListener('sf-store', h); return () => removeEventListener('sf-store', h) }, [])
  const set = patch => { const n = { ...read(), ...patch }; localStorage.setItem(KEY, JSON.stringify(n)); setP(n); dispatchEvent(new CustomEvent('sf-store', { detail: KEY })) }
  return [p, set]
}
export function usePermission() {
  const [perm, setPerm] = useState('unknown')
  useEffect(() => { let live = true, off; const check = () => notifyPermission().then(x => live && setPerm(x))
    check(); onResume(check).then(f => { off = f; if (!live) f() }); const h = () => check(); addEventListener('sf-perm', h)
    return () => { live = false; off?.(); removeEventListener('sf-perm', h) } }, [])
  return perm
}
export async function askPermission() {
  let ok = false
  if (isNative) { try { ok = await askNotifyNative() } catch {} }
  else if ('Notification' in window) { if (Notification.permission === 'granted') ok = true; else if (Notification.permission !== 'denied') { try { ok = (await Notification.requestPermission()) === 'granted' } catch {} } }
  dispatchEvent(new Event('sf-perm')); return ok
}
const go = route => dispatchEvent(new CustomEvent('sf-go', { detail: route }))
async function showWeb(n) { try { const reg = await navigator.serviceWorker?.ready; if (reg?.showNotification) return await reg.showNotification(n.title, { body: n.body, ...WEB_ICON, tag: 'sf-daily', data: { route: n.route } }) } catch {}
  try { const x = new Notification(n.title, { body: n.body, ...WEB_ICON, tag: 'sf-daily' }); x.onclick = () => { focus(); go(n.route); x.close() } } catch {} }
const cycleOf = c => c.sample ? null : { start: c.start, len: c.len, periodLen: c.periodLen, ov: c.ov, luteal: c.luteal }
// mounted once in App: keeps the schedule rolling forward on open, on resume and whenever her logs, name or settings change
export function NotifyManager() {
  const { c, profile } = useCycle(); const [p] = useNotifyPrefs(); const perm = usePermission(); const [wake, setWake] = useState(0); const [wv, setWv] = useState(0)
  useEffect(() => { const h = e => e.detail === 'sf-welcome' && setWv(v => v + 1); addEventListener('sf-store', h); return () => removeEventListener('sf-store', h) }, [])
  const avoid = welcomeAvoid(readWelcome())
  useEffect(() => { let off, live = true; onResume(() => setWake(w => w + 1)).then(f => { off = f; if (!live) f() }); return () => { live = false; off?.() } }, [])
  const cy = cycleOf(c), sig = [JSON.stringify(p), perm, wake, wv, keyOf(), profile.name, c.periodLen, cy && keyOf(cy.start), c.len, c.ov, c.luteal].join('|')
  useEffect(() => {
    if (isNative) { if (perm === 'unknown') return; scheduleDailyNative(plan({ cycle: cy, prefs: p, name: profile.name, days: DAYS_AHEAD[platformName] || 18, avoid })); return }
    // web can't schedule background notes: show today's latest due one (within 3 h) and time the rest of today while Softflow is open
    if (perm !== 'granted') return
    let live = true; const timers = []
    // push on: the server sends the three notes even when Softflow is closed, so no local notes for the same slots (no duplicates)
    syncPush(p, profile.name).then(on => { if (!live || on || pushActive() || !p.on) return
    const now = new Date(), today = keyOf(now), list = plan({ cycle: cy, prefs: p, name: profile.name, now: new Date(now.getFullYear(), now.getMonth(), now.getDate()), days: 1 })
    const due = list.filter(n => n.at <= now && now - n.at < 3 * 36e5).at(-1)
    if (due && localStorage.getItem(SHOWN) !== `${today}-${due.slot}`) { localStorage.setItem(SHOWN, `${today}-${due.slot}`); showWeb(due) }
    timers.push(...list.filter(n => n.at > now).map(n => setTimeout(() => { if (pushActive()) return; localStorage.setItem(SHOWN, `${today}-${n.slot}`); showWeb(n) }, n.at - now))) })
    return () => { live = false; timers.forEach(clearTimeout) }
  }, [sig])
  return null
}
const Switch = ({ on, onClick, label, small }) => <motion.button whileTap={{ scale: .95 }} onClick={onClick} role="switch" aria-checked={on} aria-label={label}
  className={`${small ? 'h-9 px-3' : 'h-10 px-4'} rounded-full text-xs font-bold shrink-0 ${on ? 'bg-[#D7F2E1] text-plum' : 'bg-amethyst text-white shadow-md shadow-violet-300'}`}>{on ? tx("On") : tx("Turn on")}</motion.button>
const SLOT_LABEL = { morning: () => tx("Morning"), afternoon: () => tx("Afternoon"), evening: () => tx("Evening") }
// Profile → Daily check-ins
export function DailyNotesCard({ say }) {
  const { c, profile } = useCycle(); const [p, set] = useNotifyPrefs(); const perm = usePermission()
  const turnOn = async () => { set({ on: true, off: false, asked: true }); const ok = await askPermission()
    say?.(ok ? tx("Daily check-ins are on") : isNative ? tx("Notifications are blocked. You can allow them in your phone’s settings.") : tx("Daily check-ins need the Softflow Android app")) }
  const test = async () => { const ok = await askPermission(); if (!ok) return say?.(tx("Please allow notifications first"))
    const cy = cycleOf(c), now = new Date(), n = compose({ phase: cy ? phaseOn(now, cy) : null, slot: 'morning', name: profile.name, day: dayNum(now) })
    if (isNative) { try { const { LocalNotifications } = await import('@capacitor/local-notifications'); await LocalNotifications.schedule({ notifications: [{ id: 1999, title: n.title, body: n.body, extra: { route: n.route }, schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true }, ...NATIVE_ICON, isExactNotification: false }] }); say?.(tx("A test note arrives in a few seconds")) } catch { say?.(tx("Couldn’t send a test note")) } }
    else { showWeb(n); say?.(tx("Test note sent")) } }
  const Row = ({ k }) => { const on = p.slots?.[k] !== false
    return <div className="flex items-center justify-between gap-2 min-h-[48px]"><span className="text-[13px] font-semibold text-plum flex-1">{SLOT_LABEL[k]()}</span>
      <input type="time" aria-label={tx("{0} time", [SLOT_LABEL[k]()])} value={p[k] || DEFAULT_PREFS[k]} disabled={!on} onChange={e => e.target.value && set({ [k]: e.target.value })} className="h-9 px-3 rounded-full bg-white/85 border border-white text-plum font-bold text-[13px] disabled:opacity-50" />
      <Switch small label={tx("{0} check-in", [SLOT_LABEL[k]()])} on={on} onClick={() => set({ slots: { ...p.slots, [k]: !on } })} /></div> }
  const blocked = isNative && p.on && (perm === 'denied' || /^prompt/.test(perm))
  return <Card className="p-3.5">
    <div className="flex items-center gap-3"><IconMark tint={TINT.sage}>{p.on ? <BellRing size={22} className="text-amethyst" /> : <Bell size={22} className="text-amethyst" />}</IconMark>
      <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Daily check-ins")}</p><p className="text-[11px] text-muted">{p.on ? (p.quiet ? tx("On · period days only") : tx("On · three a day, fitted to your phase")) : tx("Three kind notes a day that follow your cycle")}</p></div>
      <Switch label={tx("Daily check-ins")} on={p.on} onClick={() => p.on ? set({ on: false, off: true }) : turnOn()} /></div>
    <p className="text-[12px] text-muted mt-2 px-1 leading-snug">{tx("Morning, afternoon and evening, a short note asks how you are, offers one small way to care for your body and links to a lesson or tool that fits your phase. Made on your phone; nothing goes to a server.")}</p>
    {!isNative && pushSupported() && perm === 'granted' && p.on && !p.quiet && <div className="mt-2 rounded-2xl p-3 flex gap-2 items-start" style={{ background: TINT.sand }}><BellRing size={16} className="text-amethyst shrink-0 mt-0.5" />
      <p className="text-[12px] text-plum leading-snug">{tx("Check-ins now reach this phone even when Softflow is closed. Only a delivery address, your time zone and language are sent, never your name or cycle.")}</p></div>}
    {!isNative && !(pushSupported() && perm === 'granted') && <div className="mt-2 rounded-2xl p-3 flex gap-2 items-start" style={{ background: TINT.sand }}><Smartphone size={16} className="text-amethyst shrink-0 mt-0.5" />
      <p className="text-[12px] text-plum leading-snug">{tx("Daily check-ins need the Softflow Android app. A web app can’t send scheduled notes when it’s closed, so here they only appear while Softflow is open.")}</p></div>}
    {blocked && <div className="mt-2 rounded-2xl p-3" style={{ background: TINT.sand }}><p className="text-[12px] text-plum leading-snug">{tx("Notifications are off for Softflow on this phone, so check-ins can’t arrive yet.")}</p>
      <PrimaryButton onClick={turnOn} className="!h-11 w-full mt-2">{tx("Allow notifications")}</PrimaryButton></div>}
    {p.on && <div className="mt-1 px-1">
      <Row k="morning" /><Row k="afternoon" /><Row k="evening" />
      <div className="flex items-center justify-between gap-2 min-h-[48px]"><span className="text-[13px] font-semibold text-plum">{tx("Period days only")}</span><Switch small label={tx("Period days only")} on={p.quiet} onClick={() => set({ quiet: !p.quiet })} /></div>
      {isNative && platformName === 'android' && <p className="text-[11px] text-muted leading-snug">{tx("Android may deliver a note a few minutes late to save battery. If they stop arriving, allow Softflow in your phone’s battery settings.")}</p>}
      <button onClick={test} className="mt-2 h-11 w-full rounded-full bg-white/85 border border-white text-plum font-bold text-sm">{tx("Send a test note")}</button>
    </div>}
  </Card>
}
// Home: asks for the notification permission once (on by default), never on first launch day, never if she said no
export function NotifyInvite() {
  const [p, set] = useNotifyPrefs(); const perm = usePermission(); const [first] = useState(() => { let f = localStorage.getItem('sf-first-open'); if (!f) { f = keyOf(); localStorage.setItem('sf-first-open', f) } return f })
  if (!isNative || !p.on || p.prompted || first === keyOf() || !/^prompt/.test(perm)) return null
  return <motion.div variants={rise}><Card className="p-3.5 mt-3"><div className="flex items-center gap-3"><IconMark tint={TINT.sage}><Bell size={22} className="text-amethyst" /></IconMark>
    <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Three kind check-ins a day?")}</p><p className="text-[11px] text-muted">{tx("Morning, afternoon and evening: a short note that follows your cycle. Change the times in Profile.")}</p></div></div>
    <div className="flex gap-2 mt-3"><PrimaryButton onClick={async () => { set({ prompted: true }); await askPermission() }} className="!h-11 flex-1">{tx("Yes, please")}</PrimaryButton>
      <button onClick={() => set({ prompted: true, on: false, off: true })} className="h-11 px-4 rounded-full bg-white/85 text-plum font-bold text-sm">{tx("Not now")}</button></div></Card></motion.div>
}
