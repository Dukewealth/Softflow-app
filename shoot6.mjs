import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles' })
await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
for (const [tab, name] of [['pulse', 'home'], ['rhythm', 'rhythm'], ['relief', 'care'], ['haven', 'haven']]) {
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message))
  await p.goto(`http://localhost:4173/?tab=${tab}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  await p.screenshot({ path: `shots/${name}-390.png` })
  for (let y = 0; y < 9000; y += 500) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120) }
  await p.waitForLoadState('networkidle'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800)
  await p.addStyleTag({ content: 'nav{display:none!important}' })
  await p.screenshot({ path: `shots/${name}-390-full.png`, fullPage: true }); await p.close()
}
console.log('errors', errs); await b.close()
