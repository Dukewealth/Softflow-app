// QA: capture what analytics would send (requests are intercepted, nothing leaves the box). Usage: node scripts/qa-analytics.mjs <url> [tz]
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
import zlib from 'zlib'
const [U = 'http://localhost:4180', tz = 'America/New_York', consent = ''] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'] }) // PostHog ignores automated browsers (navigator.webdriver)
const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: tz, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' }) // PostHog drops HeadlessChrome as a bot
await c.addInitScript(([s, consent]) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); if (consent) localStorage.setItem('sf-analytics', consent) }, [seed, consent])
const sent = [], hosts = new Set()
await c.route(/posthog\.com/, async r => { hosts.add(new URL(r.request().url()).host + new URL(r.request().url()).pathname); const buf = r.request().postDataBuffer(); let body = ''
  if (buf) { try { body = zlib.gunzipSync(buf).toString() } catch { body = buf.toString() } }
  try { const j = JSON.parse(body.startsWith('data=') ? decodeURIComponent(body.slice(5)) : body); for (const e of [].concat(j.batch || j)) e?.event && sent.push(e) } catch {}
  r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('/config') ? '{}' : '{"status":1}' }) })
const p = await c.newPage(); p.on('console', m => /posthog|PostHog|\[PostHog/i.test(m.text()) && console.error('console:', m.text().slice(0, 200))); p.on('request', r => /posthog/.test(r.url()) && console.error('req', r.method(), r.url().slice(0, 90)))
const cookies = () => c.cookies()
await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
for (const n of ['Cycle', 'Care', 'Haven', /^Me/]) { await p.locator('nav').getByRole('button', { name: n }).first().click(); await p.waitForTimeout(900) }
await p.goto(U + '/?tab=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(800); await p.getByRole('radio').nth(2).click().catch(() => {}); await p.waitForTimeout(5000)
await p.waitForTimeout(4000)
await p.goto(U + '/plans', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
await p.evaluate(() => window.dispatchEvent(new Event('beforeunload'))); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(8000)
const ck = await cookies(), keys = await p.evaluate(() => Object.keys(localStorage).filter(k => /ph_|posthog/i.test(k)))
const bad = ['$session_entry_url', '$raw_user_agent', 'title', '$ip', '$current_url', '$pathname', '$referrer', '$title', '$host', 'name', 'symptoms', 'start']
console.log(JSON.stringify({ tz, consent, endpoints: [...hosts], events: sent.map(e => `${e.event} ${JSON.stringify(Object.fromEntries(Object.entries(e.properties || {}).filter(([k]) => !k.startsWith('$') || ['$geoip_disable', '$process_person_profile', '$ip'].includes(k))))}`),
  allKeys: [...new Set(sent.flatMap(e => Object.keys(e.properties || {}).concat(Object.keys(e).filter(k => k.startsWith('$')))))].join(' '), leaked: sent.flatMap(e => bad.filter(k => k in (e.properties || {}))), cookies: ck.map(x => x.name), lsKeys: keys }, null, 1))
await b.close()
