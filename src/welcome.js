// One-time "congrats on downloading Softflow": pure logic (tested in tests/welcome.test.mjs). UI: src/welcomeClient.jsx
import { tx } from './i18n.js'
export const WELCOME_KEY = 'sf-welcome', WELCOME_ID = 1990, WELCOME_DELAY = 5e3, WELCOME_ROUTE = '/?tab=relief&view=learn'
// state: 'new' (fresh install, not greeted yet) → 'scheduled' (notification set, at = time) | 'card' (show the Home card) → 'done'; 'legacy' = existing user, never greeted
// Decided once, before onboarding can write anything: anyone with data from an earlier version (or a restored backup) is 'legacy'.
export function initialWelcome(store) {
  const get = k => { try { return store.getItem(k) } catch { return null } }
  const saved = get(WELCOME_KEY); if (saved) { try { return JSON.parse(saved) } catch { return { state: 'done' } } }
  let periods = 0; try { periods = (JSON.parse(get('sf-cycle') || '{}').periods || []).length } catch {}
  const legacy = !!(get('sf-onboarded') || periods || get('sf-first-open') || get('sf-notify') || get('sf-profile'))
  const w = { state: legacy ? 'legacy' : 'new' }; try { store.setItem(WELCOME_KEY, JSON.stringify(w)) } catch {}
  return w
}
// next step once she's in the app; permission = result of the (single) notification prompt, native = Capacitor app
// granted → a real system notification a few seconds later (native: scheduled local note; web/PWA: service-worker note). Denied → quiet Home card
export const WEB_DELAY = 4e3
export function decideWelcome(w, { native, granted, now = Date.now() }) {
  if (w.state !== 'new') return w
  if (native) return granted ? { state: 'scheduled', at: now + WELCOME_DELAY } : { state: 'card' }
  return granted ? { state: 'webnote', webAt: now + WEB_DELAY } : { state: 'card' }
}
// web note still owed? (not shown yet, and not stale: if she left before it fired, show it on the next open within a day)
export const webDue = (w, now = Date.now()) => !!w?.webAt && !w.webShown && now - w.webAt < 864e5
export const welcomeAvoid = w => { const t = w?.state === 'scheduled' ? w.at : w?.webAt; return t ? [new Date(t)] : [] }
// playful, once. No name yet → a kind, playful fallback
const who = name => (name || '').trim() || tx("superstar")
export function welcomeNote(name) {
  return { id: WELCOME_ID, title: tx("You did it, {0}!", [who(name)]), body: tx("Softflow is officially on your team. Your body called, it says thanks. Come say hi!"), route: WELCOME_ROUTE }
}
export function welcomeCard(name) {
  const n = welcomeNote(name); return { title: n.title, body: n.body, cta: tx("Come say hi"), close: tx("Close") }
}
// warm pre-prompt shown before the system permission dialog (also gives iOS the tap it requires)
export function welcomeAsk(name) {
  return { title: tx("Can we send you a little hello, {0}?", [who(name)]), body: tx("Allow notifications and your welcome note lands on your phone, followed by three gentle check-ins a day. You can change this anytime in Profile."), yes: tx("Allow notifications"), no: tx("Not now") }
}
