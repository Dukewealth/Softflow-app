import { chromium, devices } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
for (const w of [360, 390, 430]) {
  const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
  const ctx = await b.newContext({ ...d, viewport: { width: w, height: w === 360 ? 640 : 780 }, timezoneId: 'America/Los_Angeles' })
  
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(w + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(w + ' ' + m.text()))
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
  // tab switch first
  await p.locator('nav button[aria-label="Cycle"]').tap(); await p.waitForTimeout(600); await p.locator('nav button[aria-label="Home"]').tap(); await p.waitForTimeout(600)
  await p.getByRole('button', { name: 'Log period' }).first().tap(); await p.waitForTimeout(700)
  const btn = p.getByRole('button', { name: 'Save period' })
  const bb = await btn.boundingBox()
  const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('button')?.textContent || e.tagName + '.' + e.className.toString().slice(0, 60)) : 'none' }, [bb.x + bb.width / 2, bb.y + bb.height / 2])
  console.log(w, 'save box', JSON.stringify(bb), 'vh', await p.evaluate(() => innerHeight), 'hit:', hit)
  await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(800)
  console.log(w, 'dialog open after tap?', await p.getByRole('dialog').count(), 'periods', await p.evaluate(() => JSON.parse(localStorage.getItem('sf-cycle') || '{}').periods?.length))
  await ctx.close()
}
console.log(errs); await b.close()
