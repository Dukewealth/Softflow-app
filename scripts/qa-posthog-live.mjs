// Live check: one real app_open to PostHog from production. QA marker: viewport 391x845 ($viewport_width = 391), since the
// event allow-list (by design) has no free "qa" property. Usage: node scripts/qa-posthog-live.mjs
import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'] })
const c = await b.newContext({ viewport: { width: 391, height: 845 }, timezoneId: 'America/New_York', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' })
await c.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.setItem('sf-onboarded', '1') } })
const p = await c.newPage(); const res = [], csp = []
p.on('response', r => /posthog\.com/.test(r.url()) && res.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).host}${new URL(r.url()).pathname}`))
p.on('console', m => /Content Security Policy|posthog/i.test(m.text()) && csp.push(m.text().slice(0, 140)))
await p.goto('https://softflow-olive.vercel.app/', { waitUntil: 'networkidle' }); await p.waitForTimeout(6000)
await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(3000)
console.log(JSON.stringify({ responses: res, consoleIssues: csp, phStorage: await p.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('ph_'))), cookies: (await c.cookies()).filter(x => /ph|posthog/i.test(x.name)).map(x => x.name) }, null, 1))
await b.close()
