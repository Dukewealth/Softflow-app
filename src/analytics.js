// Privacy-safe usage analytics (PostHog, EU cloud by default). See docs/ANALYTICS.md.
// - No key (VITE_POSTHOG_KEY) or no consent -> nothing is loaded and nothing is sent.
// - Anonymous random ID kept in localStorage only, no cookies, no autocapture, no session recording,
//   no IP stored, no page URLs/referrers/titles. Only the event names + allow-listed properties below.
// - NEVER pass names, photos, dates, symptoms, notes or any health data to track().
const env = (typeof import.meta !== 'undefined' && import.meta.env) || {}
export const KEY = env.VITE_POSTHOG_KEY || ''
export const HOST = env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'
export const CONSENT = 'sf-analytics' // '1' on, '0' off, missing = regional default
export const APP_VERSION = env.VITE_APP_VERSION || ''

// GDPR/UK GDPR: off by default in the EU/EEA/UK (and nearby European time zones); on by default elsewhere, with a clear note.
const EU_ATLANTIC = new Set(['Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Reykjavik', 'Atlantic/Faroe', 'Arctic/Longyearbyen'])
export const consentRegion = tz => (tz && (tz.startsWith('Europe/') || EU_ATLANTIC.has(tz))) ? 'eu' : 'other'
export const defaultConsent = tz => consentRegion(tz) !== 'eu'
const tzNow = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return '' } }
export function consented(ls = globalThis.localStorage, tz = tzNow()) { const v = ls?.getItem(CONSENT); return v === '1' ? true : v === '0' ? false : defaultConsent(tz) }

// Allow-list: event -> permitted property names. Anything else is dropped before sending.
export const EVENTS = {
  app_open: ['platform', 'language', 'app_version'],
  onboarding_completed: ['language'],
  tab_viewed: ['tab'],
  feature_used: ['feature', 'id'],
  plans_viewed: [],
  signup_card_shown: [],
  signup_card_dismissed: [],
  $pageview: ['tab'],
}
const SAFE_VALUE = /^[a-z0-9_.-]{1,40}$/i // ids and enums only: no free text, no dates, no names
export function scrub(event, props = {}) {
  const allowed = EVENTS[event]; if (!allowed) return null
  const out = {}; for (const k of allowed) { const v = props[k]; if (typeof v === 'string' && SAFE_VALUE.test(v) && !/\d{4}-\d{2}-\d{2}/.test(v)) out[k] = v }
  return out
}
export const CONFIG = {
  api_host: HOST, persistence: 'localStorage', disable_persistence: false, autocapture: false, capture_pageview: false, capture_pageleave: false,
  disable_session_recording: true, enable_heatmaps: false, capture_performance: false, capture_dead_clicks: false, disable_surveys: true,
advanced_disable_feature_flags: true, rageclick: false, mask_all_text: true, mask_all_element_attributes: true,
  ip: false, save_referrer: false, store_google: false, disable_external_dependency_loading: true,
  property_denylist: ['$ip', '$current_url', '$pathname', '$host', '$referrer', '$referring_domain', '$initial_referrer', '$initial_referring_domain', '$title', '$search_engine', '$session_entry_url', '$session_entry_host', '$session_entry_pathname', '$session_entry_referrer', '$session_entry_referring_domain', '$raw_user_agent', '$prev_pageview_pathname', 'title'],
  debug: env.VITE_POSTHOG_DEBUG === '1',
  person_profiles: 'identified_only', // anonymous events only; we never identify anyone
}
let ph = null, loading = null
async function client() {
  if (!KEY || typeof window === 'undefined' || !consented()) return null
  if (ph) return ph
  loading ||= import('posthog-js').then(({ default: p }) => {
    p.init(KEY, { ...CONFIG, before_send: e => { if (!e) return e; for (const k of CONFIG.property_denylist) delete e.properties?.[k]; e.properties && Object.assign(e.properties, { $process_person_profile: false, $geoip_disable: true }) && delete e.properties.title; delete e.$set; delete e.$set_once; return e } })
    ph = p; if (CONFIG.debug) window.__ph = p; return p }).catch(() => null)
  return loading
}
export function track(event, props) {
  const clean = scrub(event, props); if (!clean || !KEY || !consented()) return
  client().then(p => p?.capture(event, clean))
}
export const pageview = tab => { track('$pageview', { tab }); track('tab_viewed', { tab }) }
export function setConsent(on) {
  try { localStorage.setItem(CONSENT, on ? '1' : '0') } catch {}
  if (!on && ph) { ph.opt_out_capturing(); ph.reset(); try { Object.keys(localStorage).filter(k => k.startsWith('ph_')).forEach(k => localStorage.removeItem(k)) } catch {} ph = null; loading = null }
  if (on && ph) ph.opt_in_capturing()
  dispatchEvent(new Event('sf-analytics'))
}
export const analyticsAvailable = () => !!KEY
