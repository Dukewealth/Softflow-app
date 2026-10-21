// The soft sign-up card: never needed for the free tier. Shown at most 3 times, from 7 days after the first launch
// and the 2nd session, then not for 30 days after "Maybe later". Never on period days or in Care/relief.
export const DAY = 864e5, WAIT_DAYS = 7, SNOOZE_DAYS = 30, MAX_SHOWS = 3, MIN_SESSIONS = 2, SESSION_GAP = 30 * 60e3
export const initial = now => ({ first: now, sessions: 0, last: null, shown: 0, dismissed: 0 })
export const startSession = (s, now) => (s.last == null || now - s.last > SESSION_GAP) ? { ...s, sessions: s.sessions + 1, last: now } : { ...s, last: now }
export function eligible(s, now, { onPeriod = false, inRelief = false, signedIn = false, onboarding = false } = {}) {
  if (signedIn || onboarding || onPeriod || inRelief) return false
  if (s.shown >= MAX_SHOWS || s.sessions < MIN_SESSIONS) return false
  if (now - s.first < WAIT_DAYS * DAY) return false
  if (s.dismissed && now - s.dismissed < SNOOZE_DAYS * DAY) return false
  return true
}
export const markShown = (s, now) => ({ ...s, shown: s.shown + 1, dismissed: now }) // counts as snoozed from the moment it shows
