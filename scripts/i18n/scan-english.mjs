// Renders every tab in FR and ES and flags visible lines that look English. Usage: node scripts/i18n/scan-english.mjs <url>
import { chromium } from 'playwright-core'
import { seed } from './seed.mjs'
const [U = 'http://localhost:4173'] = process.argv.slice(2)
const EN = /\b(the|your|you|and|with|this|that|for|day|lower|higher|some|today|period)\b/i
const OK = /Softflow|PostHog|NHS|Mayo|ACOG|PMDD|PCOS|Pexels|\bOK\b/
const PAGES = ['/?tab=pulse', '/?tab=rhythm', '/?tab=haven', '/?tab=relief&view=relief', '/?tab=relief&view=learn', '/?tab=relief&view=breast', '/?tab=profile']
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const hits = new Set()
for (const lang of ['fr', 'es']) { const c = await b.newContext({ viewport: { width: 390, height: 844 } })
  await c.addInitScript(([s, l]) => { localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', l) }, [seed, lang])
  const p = await c.newPage()
  for (const path of PAGES) { await p.goto(U + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000)
    const grab = async where => { const lines = await p.evaluate(() => document.body.innerText.split('\n').map(s => s.trim()).filter(Boolean))
      for (const l of lines) if (EN.test(l) && !OK.test(l)) hits.add(`${lang} ${where} :: ${l.slice(0, 90)}`) }
    await grab(path); const tabs = await p.locator('[role=tab]:visible').all()
    for (const t of tabs) { const id = await t.getAttribute('id'); await t.click().catch(() => {}); await p.waitForTimeout(700); await grab(`${path} #${id}`) } }
  await c.close() }
await b.close(); console.log([...hits].join('\n') || 'no English found')
