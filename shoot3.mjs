import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
for (const w of [360, 390, 430]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles' })
  await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message))
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
  await p.screenshot({ path: `shots/home-${w}-fold.png` }); await p.screenshot({ path: `shots/home-${w}-full.png`, fullPage: true })
  // affirmation containment check over 5 rotations, sampled mid-animation too
  let bad = 0
  for (let t = 0; t < 22; t++) {
    bad += await p.evaluate(() => { const box = document.querySelector('[aria-live=polite]'); const cb = box.parentElement.getBoundingClientRect(); const bb = box.getBoundingClientRect()
      return [...box.querySelectorAll('p')].filter(el => { const r = el.getBoundingClientRect(); const range = document.createRange(); range.selectNodeContents(el); const tr = range.getBoundingClientRect(); return tr.right > cb.right + 1 || el.scrollHeight > bb.height + 1 }).length })
    await p.waitForTimeout(950)
  }
  const docW = await p.evaluate(() => document.documentElement.scrollWidth)
  console.log(w, 'affirmation overflow samples:', bad, 'docWidth:', docW)
  await ctx.close()
}
console.log('errors', errs); await b.close()
