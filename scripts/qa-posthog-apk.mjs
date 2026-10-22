// Runs the web assets from the APK in Chrome with a stubbed Capacitor Android bridge (no emulator: /dev/kvm isn't usable here),
// sends real events to PostHog (QA marker: viewport 391x845), and checks platform=android + that the anonymous ID survives a relaunch.
import { chromium } from 'playwright-core'
import zlib from 'zlib'
const U = process.argv[2] || 'http://localhost:4190'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'] })
const c = await b.newContext({ viewport: { width: 391, height: 845 }, timezoneId: 'America/New_York', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36' })
await c.addInitScript(() => { window.androidBridge = { postMessage: () => {} }; if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.setItem('sf-onboarded', '1') } })
const out = [], ids = []
await c.route(/eu\.i\.posthog\.com\/e\//, async r => { const buf = r.request().postDataBuffer(); let body = ''; try { body = zlib.gunzipSync(buf).toString() } catch { body = buf?.toString() || '' } try { const j = JSON.parse(body); for (const e of [].concat(j.batch || j)) e?.event && out.push(`${e.event} platform=${e.properties?.platform ?? '-'} vw=${e.properties?.$viewport_width}`) } catch { out.push('(compressed batch)') }
  const resp = await r.fetch(); out.push(`-> ${resp.status()} from eu.i.posthog.com`); await r.fulfill({ response: resp }) })
for (let run = 0; run < 2; run++) {
  const p = await c.newPage(); await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(6000)
  ids.push(await p.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith('ph_')); return k ? JSON.parse(localStorage.getItem(k)).distinct_id : null })); await p.close() }
console.log(JSON.stringify({ events: out, idSurvivesRelaunch: !!ids[0] && ids[0] === ids[1], cookies: (await c.cookies()).map(x => x.name) }, null, 1)); await b.close()
