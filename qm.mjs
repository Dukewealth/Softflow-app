import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const w of [360, 390, 430]) { const ctx = await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); await p.goto('http://localhost:4173/?affirmstart=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
  const box = await p.locator('[aria-live="polite"]').locator('xpath=../..').boundingBox()
  await p.screenshot({ path: `shots/quote-fix-matcha-${w}.png`, clip: box })
  console.log(w, await p.evaluate(() => { const s = [...document.querySelectorAll('[aria-live="polite"] span')]; const img = document.querySelector('img[fetchpriority]').getBoundingClientRect(); return s.map(x => Math.round(x.getBoundingClientRect().right)).join(',') + ' photoLeft ' + Math.round(img.left) + ' fadeEnd ' + Math.round(img.left + img.width * .3) }))
  await p.waitForTimeout(2300); for (let k = 0; k < 16; k++) { await p.screenshot({ path: `shots/quote-fix-transition-${w}-${k}.png`, clip: box }); await p.waitForTimeout(60) }
  await ctx.close() }
await b.close()
