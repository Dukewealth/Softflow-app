// Screenshot every relief-guide step card. Usage: node scripts/qa-relief-steps.mjs <url> <tag>
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const [U = 'http://localhost:4173', tag = 'after'] = process.argv.slice(2)
const SYMS = ['Cramps', 'Lower back', 'Fatigue', 'Bloating', 'Headache', 'Low mood', 'Nausea', 'Tender breasts']
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const [vw, vh, dev] of [[390, 844, 'phone'], [820, 1180, 'tablet']]) {
  const c = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 })
  await c.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', 'en') }, seed)
  const p = await c.newPage(); await p.goto(U + '/?tab=relief&view=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
  for (const sym of SYMS) {
    await p.getByRole('radio', { name: new RegExp('^' + sym + '$', 'i') }).first().click(); await p.waitForTimeout(500)
    const card = p.locator('[data-shot=protocol]'); const dots = card.getByRole('button', { name: /^Step \d+$/ })
    const n = await dots.count()
    for (let i = 0; i < n; i++) { await dots.nth(i).click(); await p.waitForTimeout(700)
      const stage = card.locator('svg[role=img]').first().locator('xpath=ancestor::div[contains(@class,"overflow-hidden")][1]')
      await stage.evaluate(e => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(200); await stage.screenshot({ path: `shots/relief-steps/${tag}-${dev}-${sym.replace(/ /g, '-').toLowerCase()}-${i + 1}.png` }) }
    console.log(dev, sym, n) }
  await c.close() }
await b.close()
