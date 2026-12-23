import { chromium, devices } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1"); localStorage.setItem('sf-install-dismissed', '1') })
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
await p.goto('http://localhost:4173/?tab=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(600)
const card = p.locator('[data-shot="protocol"]'), shot = async n => { await card.evaluate(e => e.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -70)); await p.waitForTimeout(700); await p.screenshot({ path: `shots/relief-guide-${n}.png` }) }
const syms = await p.getByRole('radiogroup', { name: 'How are you feeling' }).getByRole('button').or(p.getByRole('radiogroup', { name: 'How are you feeling' }).getByRole('radio')).allTextContents()
console.log(syms)
try { for (const s of syms) { await p.getByRole('radiogroup').locator('button,[role=radio]').filter({ hasText: s }).first().tap(); await p.waitForTimeout(500)
  const n = await card.getByRole('button', { name: /^Step \d+$/ }).count()
  for (let i = 0; i < n; i++) { await card.getByRole('button', { name: `Step ${i + 1}`, exact: true }).tap(); await p.waitForTimeout(900); await card.locator('svg[role=img]').last().screenshot({ path: `/tmp/art-${s.replace(/ /g,'_')}-${i}.png` }) }
}
} catch (e) { console.log('FAIL', e.message.slice(0,200), errs, await p.evaluate(() => document.body.innerText.slice(0,300))); process.exit(1) }
await p.getByRole('radiogroup').locator('button').filter({ hasText: 'Cramps' }).first().tap(); await p.waitForTimeout(500); await card.getByRole('button', { name: 'Step 1', exact: true }).tap(); await shot('1-cramps-heat')
await card.getByRole('button', { name: 'Mark as done' }).tap(); await p.waitForTimeout(600); await shot('2-cramps-childpose')
const bb = await card.locator('svg[role=img]').last().boundingBox(); await p.mouse.move(bb.x + bb.width - 20, bb.y + 60); await p.mouse.down(); await p.mouse.move(bb.x + 10, bb.y + 60, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(700); await shot('3-swiped-kneeschest')
await card.getByRole('button', { name: /Time this step/ }).tap(); await p.waitForTimeout(2300); await shot('4-step-timer')
await card.getByRole('button', { name: 'Step 6', exact: true }).tap(); await shot('5-cramps-nsaid')
await card.getByRole('button', { name: /^Start$/ }).tap(); await p.waitForTimeout(2300); await shot('6-session')
await card.getByRole('button', { name: 'Red flags' }).tap(); await shot('7-redflags')
for (const [s, n] of [['Bloating', '8-bloating'], ['Headache', '9-headache'], ['Nausea', '10-nausea']]) { await p.getByRole('radiogroup').locator('button,[role=radio]').filter({ hasText: s }).first().tap(); await p.waitForTimeout(400); await card.getByRole('button', { name: 'Step 3', exact: true }).tap(); await shot(n) }
console.log('errors', errs); await b.close()
