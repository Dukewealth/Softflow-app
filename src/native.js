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
  if (profile.periodReminder) { const d = at(addD(c.nextPeriod, -2), 9); if (d > now) list.push({ id: 101, title: 'Softflow', body: 'Your period may start in about 2 days. Pack something soft for you, love 💜', schedule: { at: d, allowWhileIdle: true } }) }
  if (profile.ovulationReminder) { let d = at(addD(c.ovDate, -5), 9); if (d < now) d = at(addD(c.ovDate, c.len - 5), 9); list.push({ id: 102, title: 'Softflow', body: 'Your fertile window may begin around today. Gentle reminder from your cycle.', schedule: { at: d, allowWhileIdle: true } }) }
  if (profile.examReminder) { const last = c.periods.at(-1); let d = at(addD(last ? last.end || last.start : c.start, 4), 10); if (d < now) d = at(addD(c.nextPeriod, profile.periodLen + 3), 10)
    list.push({ id: 103, title: 'Softflow', body: 'Time for your monthly breast self-check. Eight loving minutes for you.', schedule: { at: d, allowWhileIdle: true } }) }
  if (list.length) await LocalNotifications.schedule({ notifications: list })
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
  await Share.share({ title: 'Softflow backup', files: [r.uri], dialogTitle: 'Save your Softflow backup' })
}
