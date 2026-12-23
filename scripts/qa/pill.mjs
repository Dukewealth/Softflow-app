import { chromium, devices } from 'playwright-core'
const [tag] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const parts = []
for (const w of [360, 390, 430]) {
  const ctx = await b.newContext({ ...d, viewport: { width: w, height: 800 } }); await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(600)
  const h = p.getByRole('button', { name: 'Log period' }).first(); await h.screenshot({ path: `/tmp/pill-home-${w}.png` })
  await p.locator('nav button[aria-label="Cycle"]').tap(); await p.waitForTimeout(800)
  const c = p.locator('main:not([hidden])').getByRole('button', { name: 'Log period' }).first(); await c.scrollIntoViewIfNeeded(); await c.screenshot({ path: `/tmp/pill-${tag}-${w}.png` })
  console.log(w, 'dup ids:', await p.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))].join(',') }))
  await ctx.close()
}
await b.close()
