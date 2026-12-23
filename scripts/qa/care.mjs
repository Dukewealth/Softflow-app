import { chromium, devices } from 'playwright-core'
const U = 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
const p = await ctx.newPage(); const errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()))
await p.goto(U + '/?tab=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(500)
for (const s of ['Cramps', 'Lower back', 'Fatigue', 'Bloating']) { await p.getByRole('radio', { name: s }).or(p.getByRole('button', { name: s, exact: true })).first().tap(); await p.waitForTimeout(700)
  const card = p.locator('img[src*="pexels"]').first(); await card.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300)
  await p.screenshot({ path: `shots/care-symptom-${s.toLowerCase().replace(' ', '-')}.png` }) }
for (let y = 0; y < 15; y++) { await p.mouse.wheel(0, 600); await p.waitForTimeout(150) }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/care-390-full.png', fullPage: true })
await p.getByRole('button', { name: /Start your check|Continue your check/ }).tap(); await p.waitForTimeout(600)
for (let i = 1; i <= 5; i++) { const c = p.locator('[data-shot="exam"]'); await c.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(900); await c.screenshot({ path: `shots/exam-${i}.png` }); if (i < 5) await p.locator('[data-shot="exam"]').getByRole('button', { name: 'Next step' }).tap() }
await p.locator('nav button[aria-label="Haven"]').tap(); await p.waitForTimeout(700); await p.screenshot({ path: 'shots/haven-390.png', fullPage: true })
await p.locator('nav button[aria-label^="Me"]').tap(); await p.waitForTimeout(2500); await p.screenshot({ path: 'shots/profile-390-full.png', fullPage: true })
console.log('errors', errs, 'bad', bad); await b.close()
