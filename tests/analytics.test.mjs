import test from 'node:test'; import assert from 'node:assert/strict'
import { scrub, consentRegion, defaultConsent, consented, CONFIG, EVENTS, track } from '../src/analytics.js'
const ls = v => ({ getItem: () => v })
test('only allow-listed events and properties are sent', () => {
  assert.equal(scrub('period_logged', { start: '2026-10-01' }), null)
  assert.deepEqual(scrub('app_open', { platform: 'web', language: 'fr', app_version: '1.0.5', name: 'Amara', date: '2026-10-01' }), { platform: 'web', language: 'fr', app_version: '1.0.5' })
  assert.deepEqual(scrub('tab_viewed', { tab: 'relief', symptoms: ['cramps'] }), { tab: 'relief' })
  assert.deepEqual(scrub('feature_used', { feature: 'relief_guide_opened', id: 'cramps', note: 'x' }), { feature: 'relief_guide_opened', id: 'cramps' })
})
test('free text, names with spaces, dates and long values are dropped', () => {
  assert.deepEqual(scrub('feature_used', { feature: 'relief guide', id: 'Amara Grace' }), {})
  assert.deepEqual(scrub('feature_used', { feature: 'x', id: '2026-10-01' }), { feature: 'x' })
  assert.deepEqual(scrub('feature_used', { feature: 'a'.repeat(41) }), {})
  assert.deepEqual(scrub('feature_used', { feature: 12 }), {})
})
test('no event can carry health or identity fields', () => {
  for (const props of Object.values(EVENTS)) for (const k of props) assert.ok(!/name|date|symptom|note|photo|flow|period|email|temp/i.test(k), k)
})
test('consent: off by default in EU/UK time zones, on elsewhere; saved choice wins', () => {
  assert.equal(consentRegion('Europe/London'), 'eu'); assert.equal(consentRegion('Europe/Paris'), 'eu'); assert.equal(consentRegion('Atlantic/Canary'), 'eu')
  assert.equal(defaultConsent('Europe/Berlin'), false); assert.equal(defaultConsent('Africa/Accra'), true); assert.equal(defaultConsent('America/New_York'), true)
  assert.equal(consented(ls(null), 'Europe/Madrid'), false); assert.equal(consented(ls('1'), 'Europe/Madrid'), true)
  assert.equal(consented(ls('0'), 'Africa/Lagos'), false); assert.equal(consented(ls(null), 'Africa/Lagos'), true)
})
test('privacy settings: no cookies, no autocapture, no recording, no IP/URL', () => {
  assert.equal(CONFIG.persistence, 'localStorage'); assert.equal(CONFIG.autocapture, false); assert.equal(CONFIG.disable_session_recording, true)
  assert.equal(CONFIG.capture_pageview, false); assert.equal(CONFIG.ip, false); assert.equal(CONFIG.mask_all_text, true)
  for (const k of ['$ip', '$current_url', '$referrer', '$title']) assert.ok(CONFIG.property_denylist.includes(k))
})
test('without a key, track() is a silent no-op', () => { assert.doesNotThrow(() => track('app_open', { platform: 'web' })) })
