// One-time "congrats on downloading Softflow": pure logic (tested in tests/welcome.test.mjs). UI: src/welcomeClient.jsx
import { tx } from './i18n.js'
export const WELCOME_KEY = 'sf-welcome', WELCOME_ID = 1990, WELCOME_DELAY = 90e3, WELCOME_ROUTE = '/?tab=relief&view=learn'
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
// web: always the Home card, plus the same text as a browser notification ~1 min later (while open) if permission is granted
export const WEB_DELAY = 60e3
export function decideWelcome(w, { native, granted, now = Date.now() }) {
  if (w.state !== 'new') return w
  if (native) return granted ? { state: 'scheduled', at: now + WELCOME_DELAY } : { state: 'card' }
  return granted ? { state: 'card', webAt: now + WEB_DELAY } : { state: 'card' }
}
// web note still owed? (not shown yet, and not stale: if she left before it fired, show it on the next open within a day)
export const webDue = (w, now = Date.now()) => !!w?.webAt && !w.webShown && now - w.webAt < 864e5
export const welcomeAvoid = w => { const t = w?.state === 'scheduled' ? w.at : w?.webAt; return t ? [new Date(t)] : [] }
export function welcomeNote(name) {
  const n = (name || '').trim()
  return { id: WELCOME_ID, title: n ? tx("Welcome to Softflow, {0}", [n]) : tx("Welcome to Softflow"),
    body: tx("Congratulations on downloading Softflow. It’s a kind step for your body. Whenever you’re ready, a short first lesson is waiting for you."), route: WELCOME_ROUTE }
}
export function welcomeCard(name) {
  const n = (name || '').trim()
  return { title: n ? tx("Congratulations, {0}", [n]) : tx("Congratulations"),
    body: tx("You downloaded Softflow and took a kind step for your body. Explore at your own pace: start with a short lesson, or simply look around."),
    cta: tx("Start a short lesson"), close: tx("Close") }
}
