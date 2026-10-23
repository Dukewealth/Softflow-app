// Web Push for the PWA (Android Chrome, iPhone 16.4+ from the home screen): the three daily check-ins arrive even when Softflow is closed.
// What leaves the phone: the browser's push address, time zone, language and the hour of each check-in. No name, no cycle data.
// Her name stays on the device: the service worker (public/sw-notify.js) reads it from the 'sf-local' cache when a note arrives.
import { LANG } from './i18n.js'
import { SLOTS } from './notifyMessages.js'
const KEY = 'sf-push'
export const pushSupported = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const pushActive = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null')?.on === true && Notification.permission === 'granted' } catch { return false } }
export const hoursOf = p => Object.fromEntries(SLOTS.map(k => [k, p.slots?.[k] === false ? false : ((h => Number.isInteger(h) && h >= 0 && h <= 23 ? h : { morning: 8, afternoon: 13, evening: 19 }[k])(parseInt(String(p[k] || ''), 10)))]))
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)) }
export async function saveLocalName(name) { try { const c = await caches.open('sf-local'); await c.put('/__sf/name', new Response(String(name || ''))) } catch {} }
const post = (u, body) => fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
// keep the server in step with her settings; returns true when push delivery is on
export async function syncPush(p, name) { try { return await sync(p, name) } catch { return false } }
async function sync(p, name) {
  if (!pushSupported()) return false
  saveLocalName(name)
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 5000))]); if (!reg?.pushManager) return false
  let sub = await reg.pushManager.getSubscription()
  const want = p.on && !p.quiet && Notification.permission === 'granted' // "period days only" needs her cycle, which never leaves the phone: local notes handle it
  if (!want) { if (sub) { try { await post('/api/push/unsubscribe', { endpoint: sub.endpoint }); await sub.unsubscribe() } catch {} } localStorage.setItem(KEY, JSON.stringify({ on: false })); return false }
  try {
    if (!sub) { const r = await fetch('/api/push/key'); if (!r.ok) throw 0; const { key } = await r.json(); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }) }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, hours = hoursOf(p), sig = JSON.stringify([sub.endpoint, tz, LANG, hours])
    const prev = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (prev?.on && prev.sig === sig && Date.now() - prev.at < 7 * 864e5) return true
    const r = await post('/api/push/subscribe', { subscription: sub.toJSON(), tz, lang: LANG, hours }); if (!r.ok) throw 0
    localStorage.setItem(KEY, JSON.stringify({ on: true, sig, at: Date.now() })); return true
  } catch { localStorage.setItem(KEY, JSON.stringify({ on: false })); return false }
}
