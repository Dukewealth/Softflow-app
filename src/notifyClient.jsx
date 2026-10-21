// Daily cycle notes: prefs, scheduling (native) / best-effort local notes (web), Profile settings and a gentle Home invite
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, BellRing } from 'lucide-react'
import { useCycle, keyOf } from './cycle'
import { plan, compose, phaseOn, dayNum, DEFAULT_PREFS } from './notify.js'
import { isNative, scheduleDailyNative, askNotifyNative } from './native'
import { Card, IconMark, PrimaryButton, TINT, rise } from './components/ui'
const KEY = 'sf-notify', SHOWN = 'sf-notify-shown'
const read = () => { try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...DEFAULT_PREFS } } }
export function useNotifyPrefs() {
  const [p, setP] = useState(read)
  useEffect(() => { const h = e => e.detail === KEY && setP(read()); addEventListener('sf-store', h); return () => removeEventListener('sf-store', h) }, [])
  const set = patch => { const n = { ...read(), ...patch }; localStorage.setItem(KEY, JSON.stringify(n)); setP(n); dispatchEvent(new CustomEvent('sf-store', { detail: KEY })) }
  return [p, set]
}
export async function askPermission() {
  if (isNative) { try { return await askNotifyNative() } catch { return false } }
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  try { return (await Notification.requestPermission()) === 'granted' } catch { return false }
}
const go = route => dispatchEvent(new CustomEvent('sf-go', { detail: route }))
function showWeb(n) { try { const x = new Notification(n.title, { body: n.body, icon: '/icon-192.png', tag: 'sf-daily' }); x.onclick = () => { focus(); go(n.route); x.close() } } catch {} }
const cycleOf = (c, profile) => c.sample ? null : { start: c.start, len: c.len, periodLen: profile.periodLen, ov: c.ov }
// mounted once in App: keeps the schedule in step with her logs, name and settings
export function NotifyManager() {
  const { c, profile } = useCycle(); const [p] = useNotifyPrefs()
  const cy = cycleOf(c, profile), sig = [p.on, p.quiet, p.morning, p.afternoon, p.evening, profile.name, profile.periodLen, cy && keyOf(cy.start), c.len, c.ov].join('|')
  useEffect(() => {
    const list = cy ? plan({ cycle: cy, prefs: p, name: profile.name, days: 21 }) : []
    if (isNative) { scheduleDailyNative(list); return }
    // web: best effort. Show today's latest due note once (if within 3 h), and time the rest of today while Softflow is open.
    if (!p.on || !cy || !('Notification' in window) || Notification.permission !== 'granted') return
    const now = new Date(), today = keyOf(now), ph = phaseOn(now, cy); if (!ph || (p.quiet && ph !== 'period')) return
    const slots = ph === 'period' ? ['morning', 'afternoon', 'evening'] : ['morning']
    const at = s => { const [h, m] = (p[s] || DEFAULT_PREFS[s]).split(':').map(Number); return new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m) }
    const due = slots.filter(s => at(s) <= now && now - at(s) < 3 * 36e5).at(-1)
    if (due && localStorage.getItem(SHOWN) !== `${today}-${due}`) { localStorage.setItem(SHOWN, `${today}-${due}`); showWeb(compose(ph, due, profile.name, dayNum(now))) }
    const timers = slots.filter(s => at(s) > now).map(s => setTimeout(() => { localStorage.setItem(SHOWN, `${today}-${s}`); showWeb(compose(ph, s, profile.name, dayNum(new Date()))) }, at(s) - now))
    return () => timers.forEach(clearTimeout)
  }, [sig])
  return null
}
const Switch = ({ on, onClick, label }) => <motion.button whileTap={{ scale: .95 }} onClick={onClick} role="switch" aria-checked={on} aria-label={label}
  className={`h-10 px-4 rounded-full text-xs font-bold shrink-0 ${on ? 'bg-[#D7F2E1] text-plum' : 'bg-amethyst text-white shadow-md shadow-violet-300'}`}>{on ? 'On' : 'Turn on'}</motion.button>
// Profile → Daily notes
export function DailyNotesCard({ say }) {
  const { c, profile } = useCycle(); const [p, set] = useNotifyPrefs(); const [explain, setExplain] = useState(false)
  const enable = async () => { const ok = await askPermission(); set({ on: ok, asked: true }); setExplain(false); say?.(ok ? 'Daily notes are on 💜' : 'Notifications are blocked. You can allow them in your phone’s settings.') }
  const test = async () => { const ok = await askPermission(); if (!ok) return say?.('Please allow notifications first')
    const cy = cycleOf(c, profile), ph = (cy && phaseOn(new Date(), cy)) || 'follicular', n = compose(ph, 'morning', profile.name, dayNum(new Date()))
    if (isNative) { const { LocalNotifications } = await import('@capacitor/local-notifications'); await LocalNotifications.schedule({ notifications: [{ id: 1999, title: n.title, body: n.body, extra: { route: n.route }, schedule: { at: new Date(Date.now() + 3000) } }] }); say?.('A test note arrives in a few seconds') }
    else { showWeb(n); say?.('Test note sent') } }
  const Time = ({ k, label }) => <label className="flex items-center justify-between gap-2 text-[13px] font-semibold text-plum min-h-[44px]">{label}
    <input type="time" value={p[k]} onChange={e => e.target.value && set({ [k]: e.target.value })} className="h-10 px-3 rounded-full bg-white/85 border border-white text-plum font-bold text-[13px]" /></label>
  return <Card className="p-3.5">
    <div className="flex items-center gap-3"><IconMark tint={TINT.sage}>{p.on ? <BellRing size={22} className="text-amethyst" /> : <Bell size={22} className="text-amethyst" />}</IconMark>
      <div className="flex-1"><p className="font-bold text-plum text-sm">Daily notes for you</p><p className="text-[11px] text-muted">{p.on ? (p.quiet ? 'On · period days only' : 'On · fitted to your cycle') : 'Kind check-ins that follow your cycle'}</p></div>
      <Switch label="Daily notes" on={p.on} onClick={() => p.on ? set({ on: false }) : setExplain(true)} /></div>
    {explain && !p.on && <div className="mt-3 rounded-2xl p-3" style={{ background: TINT.sand }}>
      <p className="text-[12px] text-plum leading-snug">On period days we’ll send three short, kind check-ins (morning, afternoon and evening). Other days, one good-morning note that fits your phase. Each one asks how you are and links to help. They’re made on your phone; nothing goes to a server.</p>
      <div className="flex gap-2 mt-2"><PrimaryButton onClick={enable} className="!h-11 flex-1">Allow notes</PrimaryButton><button onClick={() => setExplain(false)} className="h-11 px-4 rounded-full bg-white/85 text-plum font-bold text-sm">Not now</button></div></div>}
    {p.on && <div className="mt-2 px-1">
      <Time k="morning" label="Morning" /><Time k="afternoon" label="Afternoon (period days)" /><Time k="evening" label="Evening (period days)" />
      <div className="flex items-center justify-between gap-2 min-h-[48px]"><span className="text-[13px] font-semibold text-plum">Period days only</span><Switch label="Period days only" on={p.quiet} onClick={() => set({ quiet: !p.quiet })} /></div>
      <button onClick={test} className="mt-1 h-11 w-full rounded-full bg-white/85 border border-white text-plum font-bold text-sm">Send a test note</button>
      {!isNative && <p className="text-[11px] text-muted mt-2 leading-snug">On the web, notes are best effort: they appear when you open Softflow or while it’s open. The Softflow app delivers them on time, even when closed.</p>}
    </div>}
  </Card>
}
// Home: a gentle invite, never on first launch
export function NotifyInvite() {
  const [p, set] = useNotifyPrefs(); const [first] = useState(() => { let f = localStorage.getItem('sf-first-open'); if (!f) { f = keyOf(); localStorage.setItem('sf-first-open', f) } return f })
  if (p.on || p.asked || first === keyOf()) return null
  return <motion.div variants={rise}><Card className="p-3.5 mt-3"><div className="flex items-center gap-3"><IconMark tint={TINT.sage}><Bell size={22} className="text-amethyst" /></IconMark>
    <div className="flex-1"><p className="font-bold text-plum text-sm">Would a kind daily note help?</p><p className="text-[11px] text-muted">A short check-in that follows your cycle, with tips when you need them.</p></div></div>
    <div className="flex gap-2 mt-3"><PrimaryButton onClick={async () => { const ok = await askPermission(); set({ on: ok, asked: true }) }} className="!h-11 flex-1">Yes, please</PrimaryButton>
      <button onClick={() => set({ asked: true })} className="h-11 px-4 rounded-full bg-white/85 text-plum font-bold text-sm">Not now</button></div></Card></motion.div>
}
