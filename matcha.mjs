import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const w of [360, 390, 430]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 932 }, deviceScaleFactor: 2, isMobile: true, timezoneId: 'America/Los_Angeles' })
  await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); await p.goto('http://localhost:4173/?affirm=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  const r = await p.evaluate(() => {
    const box = document.querySelector('[aria-live=polite]'), t = box.querySelector('p'), card = box.closest('.rounded-\\[32px\\]')
    const rg = document.createRange(); rg.selectNodeContents(t); const rects = [...rg.getClientRects()]; const tr = rg.getBoundingClientRect()
    const lines = new Set(rects.map(r => Math.round(r.top))).size
    const pill = [...card.querySelectorAll('span')].find(s => s.textContent.startsWith('Day 14')).getBoundingClientRect()
    const cta = card.querySelector('button').getBoundingClientRect(); const img = card.querySelector('img'); const ir = img.getBoundingClientRect()
    const sub = [...card.querySelectorAll('p')].find(x => x.textContent.startsWith('Fertile')).getBoundingClientRect()
    const hit = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom)
    // photo's visible (opaque) region starts ~30% into the image due to the mask
    const photoVisible = { left: ir.left + ir.width * .3, right: ir.right, top: ir.top, bottom: ir.bottom }
    const bb = box.getBoundingClientRect()
    return { text: t.textContent, lines, fontSize: getComputedStyle(t).fontSize, overPill: hit(tr, pill), overCTA: hit(tr, cta), overSub: hit(tr, sub), overPhoto: hit(tr, photoVisible), overflowBox: tr.bottom > bb.bottom + .5 || tr.top < bb.top - .5, lastLine: rects.length ? t.textContent.slice(-9) : '' }
  })
  console.log(w, JSON.stringify(r))
  if (w !== 390) await p.screenshot({ path: `shots/home-matcha-${w}.png` })
  await ctx.close()
}
await b.close()
