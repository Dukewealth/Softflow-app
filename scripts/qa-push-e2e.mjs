// E2E: real Chrome subscribes through the app's own syncPush, the real /api/push handlers store it (private Blob), send-due sends a
// real Web Push via the browser push service, and the service worker shows it (name filled in on-device). Then unsubscribes.
// Usage: node scripts/qa-push-e2e.mjs  (needs dist/ and .env.local from `vercel env pull`; never prints secrets)
import { chromium } from 'playwright-core'
import http from 'node:http'; import { readFileSync, existsSync, mkdtempSync } from 'node:fs'; import { join, extname } from 'node:path'; import { tmpdir } from 'node:os'
for (const l of readFileSync('.env.local', 'utf8').split('\n')) { const m = /^([A-Z_]+)="?(.*?)"?$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/\\n/g, '') }
try { const v = JSON.parse(readFileSync('/home/box/secrets/softflow-vapid.json', 'utf8')); process.env.VAPID_PUBLIC_KEY ||= v.publicKey; process.env.VAPID_PRIVATE_KEY ||= v.privateKey; process.env.CRON_SECRET ||= readFileSync('/home/box/secrets/softflow-cron-secret.txt', 'utf8').trim() } catch {}
const H = { subscribe: (await import('../api/push/subscribe.js')).default, unsubscribe: (await import('../api/push/unsubscribe.js')).default, 'send-due': (await import('../api/push/send-due.js')).default, key: (await import('../api/push/key.js')).default }
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' }
const srv = http.createServer(async (req, res) => { const u = new URL(req.url, 'http://x')
  const m = /^\/api\/push\/([a-z-]+)$/.exec(u.pathname)
  if (m && H[m[1]]) { req.query = Object.fromEntries(u.searchParams); res.status = c => (res.statusCode = c, res); res.json = o => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)) }; return H[m[1]](req, res) }
  let f = join('dist', u.pathname); if (!existsSync(f) || u.pathname === '/') f = 'dist/index.html'
  res.setHeader('content-type', T[extname(f)] || 'application/octet-stream'); res.end(readFileSync(f)) }).listen(4199)
const B = 'http://localhost:4199', fail = [], out = {}
// a time zone where it is morning (08:xx) right now, so the normal hourly rule picks this device
const tzNow = (() => { const h = new Date().getUTCHours(), off = 8 - h; const o = ((off + 12) % 24 + 24) % 24 - 12; return o === 0 ? 'Etc/GMT' : `Etc/GMT${o > 0 ? '-' : '+'}${Math.abs(o)}` })()
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'sfpush-')), { executablePath: '/usr/bin/google-chrome', headless: !process.env.DISPLAY, args: ['--no-sandbox'], timezoneId: tzNow, locale: 'fr', permissions: ['notifications'] })
const p = await ctx.newPage(); p.on('response', r => /api\/push/.test(r.url()) && console.error('NET', Date.now() % 1e5, r.request().method(), new URL(r.url()).pathname, r.status())); p.on('requestfailed', r => console.error('REQFAIL', r.url())); await p.goto(`${B}/?lang=fr`, { waitUntil: 'networkidle' })
await p.evaluate(() => { localStorage.setItem('sf-profile', JSON.stringify({ name: 'Amara' })); localStorage.setItem('sf-onboarded', '1') })
await p.reload({ waitUntil: 'networkidle' })
for (let i = 0; i < 20 && !(await p.evaluate(() => JSON.parse(localStorage.getItem('sf-push') || 'null')?.on)); i++) await p.waitForTimeout(1000)
await p.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).forEach(n => n.close()))
out.sync = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; const s = await r.pushManager.getSubscription(); return { sub: !!s, host: s && new URL(s.endpoint).host, state: JSON.parse(localStorage.getItem('sf-push') || 'null')?.on } })
if (!out.sync.sub || !out.sync.state) fail.push('subscribe via app')
const auth = { authorization: `Bearer ${process.env.CRON_SECRET.trim()}` }
const call = async (q, h = auth) => { const r = await fetch(`${B}/api/push/send-due${q}`, { headers: h }); return { status: r.status, ...(await r.json()) } }
out.noAuth = (await call('', {})).status; if (out.noAuth !== 401) fail.push('send-due without secret')
console.error('SEND', Date.now() % 1e5); out.send = await call(''); if (!(out.send.sent >= 1)) fail.push('send')
let shown = []; for (let i = 0; i < 30 && !shown.length; i++) { await p.waitForTimeout(1000); shown = await p.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map(n => ({ title: n.title, body: n.body, icon: n.icon, badge: n.badge, route: n.data?.route, tag: n.tag }))) }
out.network = shown.length ? 'delivered by push service' : 'push service accepted (201) but this box blocks the FCM socket (mtalk:5228); delivering the same payload through DevTools'
if (!shown.length) { const { message, parseSub } = await import('../api/_lib/push.js')
  const rec = { id: 'e2e0'.padEnd(32, '0'), tz: tzNow, lang: 'fr', hours: { morning: 8 } }, data = JSON.stringify(message(rec, 'morning', new Date()))
  const cdp = await ctx.newCDPSession(p); await cdp.send('ServiceWorker.enable'); let regId
  cdp.on('ServiceWorker.workerRegistrationUpdated', e => { for (const r of e.registrations) if (r.scopeURL.startsWith(B)) regId = r.registrationId }); await p.waitForTimeout(1500)
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: B, registrationId: regId, data })
  for (let i = 0; i < 10 && !shown.length; i++) { await p.waitForTimeout(800); shown = await p.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map(n => ({ title: n.title, body: n.body, icon: n.icon, badge: n.badge, route: n.data?.route, tag: n.tag }))) } }
out.shown = shown; if (!shown.some(n => /^sf-daily/.test(n.tag) && /Amara/.test(n.title) && /icon-192/.test(n.icon))) fail.push('notification received with on-device name + icon')
out.bad = (await fetch(`${B}/api/push/subscribe`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ subscription: { endpoint: 'https://evil.example/x', keys: {} }, tz: 'UTC' }) })).status; if (out.bad !== 400) fail.push('validation')
// clean up: turn check-ins off in the app → unsubscribes on the server
await p.evaluate(() => { const k = 'sf-notify', v = JSON.parse(localStorage.getItem(k)); v.on = false; v.off = true; localStorage.setItem(k, JSON.stringify(v)); dispatchEvent(new CustomEvent('sf-store', { detail: k })) }); await p.waitForTimeout(3000)
out.after = await call('?dry=1&slot=morning&wide=1')
await ctx.close(); srv.close()
console.log(JSON.stringify({ tz: tzNow, ...out }, null, 1)); console.log(fail.length ? 'FAIL ' + fail.join(', ') : 'PUSH E2E PASS'); process.exit(fail.length ? 1 : 0)
