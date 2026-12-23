import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
for (const w of [390, 430]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto('http://localhost:4173/?tab=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  await p.screenshot({ path: `shots/care-${w}.png` })
  if (w === 390) {
    for (let y = 0; y < 5000; y += 400) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120) }
    await p.waitForLoadState('networkidle'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600)
    await p.addStyleTag({ content: 'nav{display:none!important}' })
    await p.screenshot({ path: 'shots/care-390-full.png', fullPage: true })
    for (const k of ['Lower back', 'Fatigue', 'Bloating']) { await p.getByRole('button', { name: k, exact: true }).click(); await p.waitForTimeout(900); await p.locator('[data-shot="protocol"] img').screenshot({ path: `shots/care-photo-${k.replace(' ', '')}.png` }) }
    await p.getByRole('button', { name: /Start your check/ }).click(); await p.waitForTimeout(900); await p.locator('[data-shot="exam"]').screenshot({ path: 'shots/care-exam-guide.png' })
  }
  await ctx.close()
}
console.log('errors', errs); await b.close()
