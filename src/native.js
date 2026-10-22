import { NATIVE_ICON, CHANNEL_ID } from './notifyIcon.js'
import { tx } from './i18n.js'
// Native (Capacitor) bridge. Every plugin is imported lazily so the web/PWA bundle stays lean,
// and every helper falls back to the web behaviour in a normal browser.
import { Capacitor } from '@capacitor/core'
export const isNative = Capacitor.isNativePlatform()
export const platformName = Capacitor.getPlatform() // 'ios' | 'android' | 'web'

export async function nativeInit() {
  if (!isNative) return
  document.documentElement.classList.add('native', `native-${platformName}`)
  const [{ StatusBar, Style }, { App }, { Browser }] = await Promise.all([import('@capacitor/status-bar'), import('@capacitor/app'), import('@capacitor/browser')])
  try { await StatusBar.setStyle({ style: Style.Light }) } catch {}
  if (platformName === 'android') { try { await StatusBar.setOverlaysWebView({ overlay: true }) } catch {} }
  // external links open in the in-app browser, never by navigating the app's web view away
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]'); if (!a) return
    const url = new URL(a.href, location.href)
    if (url.origin === location.origin || !/^https?:$/.test(url.protocol)) return
    e.preventDefault(); Browser.open({ url: url.href, presentationStyle: 'popover', toolbarColor: '#F5F3F8' })
  }, true)
  // light haptics on key taps: primary buttons, toggles, chips and checkable items
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest?.('button, [role=switch], [role=radio]'); if (!b || b.disabled) return
    if (b.matches('[aria-pressed], [role=switch], [role=radio], [aria-checked]') || /\bbg-amethyst\b/.test(b.className)) haptic()
  }, { passive: true })
  try { const { LocalNotifications } = await import('@capacitor/local-notifications')
    if (platformName === 'android') { try { await LocalNotifications.createChannel({ id: CHANNEL_ID, name: tx("Softflow notes"), description: tx("Your welcome note, daily check-ins and cycle reminders"), importance: 4, visibility: 1, vibration: true, lights: true, lightColor: '#6633D1' }) } catch {} }
    LocalNotifications.addListener('localNotificationActionPerformed', a => { const r = a?.notification?.extra?.route; if (r) dispatchEvent(new CustomEvent('sf-go', { detail: r })) }) } catch {}
  App.addListener('backButton', ({ canGoBack }) => { if (canGoBack && location.pathname !== '/') history.back(); else App.minimizeApp() })
}
export async function hideSplash() { if (!isNative) return; try { const { SplashScreen } = await import('@capacitor/splash-screen'); await SplashScreen.hide({ fadeOutDuration: 0 }) } catch {} }
export async function haptic(kind = 'light') {
  if (!isNative) return
  try { const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics')
    if (kind === 'success') await Haptics.notification({ type: NotificationType.Success }); else await Haptics.impact({ style: kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light }) } catch {}
}
export async function askNotifyNative() {
  const { LocalNotifications } = await import('@capacitor/local-notifications')
  let p = await LocalNotifications.checkPermissions(); if (p.display !== 'granted') p = await LocalNotifications.requestPermissions()
  return p.display === 'granted'
}
const at = (d, h) => { const x = new Date(d); x.setHours(h, 0, 0, 0); return x }
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
// schedule the next period, fertile-window and self-exam reminders as real local notifications (no server, nothing leaves the phone)
export async function scheduleNative({ profile, c }) {
  if (!isNative) return
  const { LocalNotifications } = await import('@capacitor/local-notifications')
  try { await LocalNotifications.cancel({ notifications: [{ id: 101 }, { id: 102 }, { id: 103 }] }) } catch {}
  if (c.sample) return
  const p = await LocalNotifications.checkPermissions(); if (p.display !== 'granted') return
  const now = new Date(), list = []
  if (profile.periodReminder) { const d = at(addD(c.nextPeriod, -2), 9); if (d > now) list.push({ id: 101, title: tx("Softflow"), body: tx("Your period may start in about 2 days. Pack something soft for you, love 💜"), schedule: { at: d, allowWhileIdle: true }, isExactNotification: false }) }
  if (profile.ovulationReminder) { let d = at(addD(c.ovDate, -5), 9); if (d < now) d = at(addD(c.nextPeriod, c.len - c.luteal - 5), 9); list.push({ id: 102, title: tx("Softflow"), body: tx("Your fertile window may begin around today. Gentle reminder from your cycle."), schedule: { at: d, allowWhileIdle: true }, isExactNotification: false }) }
  if (profile.examReminder) { const last = c.periods.at(-1); let d = at(addD(last ? last.end || last.start : c.start, 4), 10); if (d < now) d = at(addD(c.nextPeriod, c.periodLen + 3), 10)
    list.push({ id: 103, title: tx("Softflow"), body: tx("Time for your monthly breast self-check. Eight loving minutes for you."), schedule: { at: d, allowWhileIdle: true }, isExactNotification: false }) }
  // inexact on purpose: we never ask for the exact-alarm permission, so Android may shift a note by a few minutes (and Doze/battery savers may batch them)
  if (list.length) { try { await LocalNotifications.schedule({ notifications: list.map(n => ({ ...n, ...NATIVE_ICON, isExactNotification: false })) }) } catch {} }
}
export async function shareNative({ title, text, url }) {
  if (isNative) { const { Share } = await import('@capacitor/share'); try { await Share.share({ title, text, url, dialogTitle: title }) } catch {} return true }
  if (navigator.share) { try { await navigator.share({ title, text, url }) } catch {} return true }
  return false
}
// save a backup file natively: write to the cache folder, then hand it to the system share sheet (Files, Drive, email…)
export async function saveFileNative(name, text) {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const r = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
  await Share.share({ title: tx("Softflow backup"), files: [r.uri], dialogTitle: tx("Save your Softflow backup") })
}

// daily cycle notes (ids 2000+), planned by src/notify.js; replaces the previous schedule each time
export async function scheduleDailyNative(list) {
  if (!isNative) return { ok: false, reason: 'web' }
  const { LocalNotifications } = await import('@capacitor/local-notifications')
  try { const pend = await LocalNotifications.getPending(); const old = pend.notifications.filter(n => n.id >= 2000 && n.id < 2200).map(n => ({ id: n.id })); if (old.length) await LocalNotifications.cancel({ notifications: old }) } catch {}
  if (!list.length) return { ok: true, count: 0 }
  try { const p = await LocalNotifications.checkPermissions(); if (p.display !== 'granted') return { ok: false, reason: 'permission' } } catch { return { ok: false, reason: 'error' } }
  // inexact + allowWhileIdle: no exact-alarm permission needed (never opens "Alarms & reminders"); Doze may delay a note a little
  // iOS keeps at most 64 pending per app: the planner sends ≤ 54 there, leaving room for the 3 cycle reminders
  const items = list.slice(0, platformName === 'ios' ? 54 : 90).filter(n => n.id >= 2000 && n.id < 2200)
    .map(n => ({ id: n.id, title: n.title, body: n.body, extra: { route: n.route }, schedule: { at: n.at, allowWhileIdle: true }, ...NATIVE_ICON, isExactNotification: false }))
  try { await LocalNotifications.schedule({ notifications: items }); return { ok: true, count: items.length } }
  catch { try { for (let i = 0; i < items.length; i += 15) await LocalNotifications.schedule({ notifications: items.slice(i, i + 15) }); return { ok: true, count: items.length } } catch { return { ok: false, reason: 'error' } } }
}
export async function notifyPermission() {
  if (!isNative) return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission === 'default' ? 'prompt' : Notification.permission
  try { const { LocalNotifications } = await import('@capacitor/local-notifications'); return (await LocalNotifications.checkPermissions()).display } catch { return 'unsupported' }
}
// re-plan when the app comes back to the foreground (the schedule is always rolled forward from "now")
export async function onResume(fn) {
  if (!isNative) { const h = () => { if (document.visibilityState === 'visible') fn() }; document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h) }
  const { App } = await import('@capacitor/app'); const l = await App.addListener('resume', fn); return () => l.remove()
}
