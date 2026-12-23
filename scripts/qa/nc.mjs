import { chromium, devices } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const nctx = await b.newContext({ ...d, viewport: { width: 390, height: 844 } }); await nctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); const p = await nctx.newPage(); const errs = []
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
await p.goto((process.argv[2] || 'http://localhost:4173') + '/?tab=relief', { waitUntil: 'networkidle' })
for (let y = 0; y < 8; y++) { await p.mouse.wheel(0, 600); await p.waitForTimeout(150) }
await p.getByRole('button', { name: /Start your check|Continue your check/ }).tap(); await p.waitForTimeout(800)
const c = p.locator('[data-shot="exam"]'); let n = 0
for (let i = 0; i < 5; i++) { n += await c.locator('.bg-amethyst\\/80, svg.w-28').count(); if (i < 4) { await c.getByRole('button', { name: 'Next step' }).tap(); await p.waitForTimeout(500) } }
for (let i = 0; i < 4; i++) { await c.getByRole('button', { name: 'Previous step' }).tap(); await p.waitForTimeout(400) }
await c.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(800); await c.screenshot({ path: 'shots/exam-nocircle.png' })
console.log('overlays found', n, 'errors', errs); await b.close()
