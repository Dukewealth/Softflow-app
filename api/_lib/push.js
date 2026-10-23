// Shared push logic (pure parts are unit-tested in tests/push.test.mjs).
// Privacy: a subscription record holds only the push endpoint + keys, an id derived from the endpoint, time zone, language and the
// hour of each enabled check-in. No name, no cycle or health data. Names are filled in on her device by the service worker.
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
const MSG = createRequire(import.meta.url)('./pushMessages.json')
export const SLOTS = ['morning', 'afternoon', 'evening']
export const DEFAULT_HOURS = { morning: 8, afternoon: 13, evening: 19 }
export const LANGS = ['en', 'fr', 'es']
// only real browser push services (no SSRF to arbitrary hosts)
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/, /^web\.push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/]
export const idOf = endpoint => createHash('sha256').update(endpoint).digest('hex').slice(0, 32)
export const okTz = tz => { if (typeof tz !== 'string' || tz.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(tz)) return false; try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true } catch { return false } }
const b64u = (s, min, max) => typeof s === 'string' && s.length >= min && s.length <= max && /^[A-Za-z0-9_-]+=*$/.test(s)
// validate + normalise the subscribe body → record or null
export function parseSub(body) {
  if (!body || typeof body !== 'object') return null
  const s = body.subscription; if (!s || typeof s.endpoint !== 'string' || s.endpoint.length > 1024) return null
  let u; try { u = new URL(s.endpoint) } catch { return null }
  if (u.protocol !== 'https:' || !PUSH_HOSTS.some(r => r.test(u.hostname))) return null
  if (!b64u(s.keys?.p256dh, 40, 200) || !b64u(s.keys?.auth, 10, 64)) return null
  const tz = okTz(body.tz) ? body.tz : null; if (!tz) return null
  const lang = LANGS.includes(body.lang) ? body.lang : 'en'
  const hours = {}; for (const k of SLOTS) { const h = body.hours?.[k]; if (h === false || h === null) continue; hours[k] = Number.isInteger(h) && h >= 0 && h <= 23 ? h : DEFAULT_HOURS[k] }
  return { id: idOf(s.endpoint), sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, tz, lang, hours }
}
// blob pathname carries everything send-due needs to decide, so it only reads the records that are due
// subs/<id>/<lang>~<m>-<a>-<e>~<tz with / as ,>.json   (x = slot off)
export const pathOf = r => `subs/${r.id}/${r.lang}~${SLOTS.map(k => r.hours[k] ?? 'x').join('-')}~${r.tz.replaceAll('/', ',')}.json`
export function parsePath(p) {
  const m = /^subs\/([0-9a-f]{32})\/(en|fr|es)~([0-9x]+-[0-9x]+-[0-9x]+)~([A-Za-z0-9_+\-,]+)\.json$/.exec(p); if (!m) return null
  const hs = m[3].split('-'), hours = {}; SLOTS.forEach((k, i) => { if (hs[i] !== 'x') hours[k] = +hs[i] })
  return { id: m[1], lang: m[2], hours, tz: m[4].replaceAll(',', '/') }
}
export function localParts(now, tz) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
  const o = Object.fromEntries(f.formatToParts(now).map(p => [p.type, p.value]))
  return { hour: +o.hour, day: Math.floor(Date.UTC(+o.year, +o.month - 1, +o.day) / 864e5) }
}
// which slot (if any) is due for this record at `now`; opts.slot + opts.window ('wide') for a manual send
const WIDE = { morning: [5, 11], afternoon: [12, 16], evening: [17, 22] }
export function dueSlot(rec, now, opts = {}) {
  const { hour } = localParts(now, rec.tz)
  if (opts.slot) { if (!(opts.slot in rec.hours)) return null; if (opts.wide) { const [a, b] = WIDE[opts.slot]; return hour >= a && hour <= b ? opts.slot : null } return rec.hours[opts.slot] === hour ? opts.slot : null }
  return SLOTS.find(k => rec.hours[k] === hour) || null
}
const hash = s => parseInt(s.slice(0, 8), 16)
// rotate: 14 lines per slot, shifted per subscriber so not everyone gets the same note
export function message(rec, slot, now) {
  const { day } = localParts(now, rec.tz), L = MSG[rec.lang] || MSG.en, list = L[slot], m = list[(day + hash(rec.id)) % list.length]
  return { t: m.t, b: m.b, r: m.r, love: L.love, slot, tag: `sf-daily-${slot}` }
}
// tiny per-instance rate limiter (best effort on serverless)
const hits = new Map()
export function limited(key, max = 20, windowMs = 6e4) { const now = Date.now(), h = (hits.get(key) || []).filter(t => now - t < windowMs); h.push(now); hits.set(key, h); if (hits.size > 5000) hits.clear(); return h.length > max }
export function headers(res) { res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'") }
export async function readJson(req, max = 4096) {
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body).length > max ? null : req.body
  let s = ''; for await (const c of req) { s += c; if (s.length > max) return null }; try { return JSON.parse(s) } catch { return null }
}
export const ipOf = req => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x'
