import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
for (const w of [390, 430]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles' })
  await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto('http://localhost:4173/?tab=rhythm', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000)
  const sfx = w === 430 ? '' : `-${w}`
  await p.screenshot({ path: `shots/rhythm${sfx}.png` }); await p.screenshot({ path: `shots/rhythm${sfx}-full.png`, fullPage: true })
  for (let y = 0; y < 6000; y += 500) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(100) }
  const card = p.locator('[data-season="Ovulatory"]'); await p.addStyleTag({ content: 'nav{display:none!important}' }); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200)
  await card.screenshot({ path: `shots/season-card-${w}.png` }); await p.addStyleTag({ content: 'nav{display:flex!important}' })
  await p.locator('[data-season="Menstrual"]').screenshot({ path: `shots/season-winter-${w}.png` }).catch(() => {})
  await ctx.close()
}
console.log('errors', errs); await b.close()
