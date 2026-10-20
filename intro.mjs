import { chromium, devices } from 'playwright-core'
import fs from 'fs'
const U = process.argv[2] || 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const R = (k, v) => console.log(k, JSON.stringify(v)); const errs = []
// frames
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 844 }, recordVideo: { dir: '/tmp/vid', size: { width: 390, height: 844 } } })
const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
const t0 = Date.now(); await p.goto(U + '/')
await p.waitForSelector('[aria-label="Welcome to Softflow"]'); const t1 = Date.now(); const at = ms => p.waitForTimeout(Math.max(0, ms - (Date.now() - t1)))
await at(250); await p.screenshot({ path: 'shots/intro-start.png' })
await at(800); await p.screenshot({ path: 'shots/intro-mid.png' })
await at(1650); await p.screenshot({ path: 'shots/intro-end.png' })
await at(2250); await p.screenshot({ path: 'shots/intro-exit.png' })
await p.waitForTimeout(800); R('gone after ~2.5s', await p.locator('[aria-label="Welcome to Softflow"]').count() === 0)
R('home visible', await p.getByText(/So glad you’re here/).isVisible())
await p.reload(); await p.waitForTimeout(500); R('once per session (reload)', await p.locator('[aria-label="Welcome to Softflow"]').count() === 0)
const vp = await p.video().path(); await ctx.close(); fs.copyFileSync(vp, 'shots/intro.webm')
// skip on tap
const c2 = await b.newContext({ ...d, viewport: { width: 390, height: 844 } }); const p2 = await c2.newPage(); await p2.goto(U + '/'); await p2.waitForSelector('[aria-label="Welcome to Softflow"]'); await p2.waitForTimeout(300)
await p2.locator('[aria-label="Welcome to Softflow"]').tap(); await p2.waitForTimeout(600); R('tap skips', await p2.locator('[aria-label="Welcome to Softflow"]').count() === 0)
// not on deep links
await (await c2.newPage()).goto(U + '/privacy'); 
// reduced motion
const c3 = await b.newContext({ ...d, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p3 = await c3.newPage(); await p3.goto(U + '/'); await p3.waitForTimeout(300)
R('reduced: static & shown', await p3.locator('[aria-label="Welcome to Softflow"]').count()); await p3.waitForTimeout(1300); R('reduced: gone <1.3s', await p3.locator('[aria-label="Welcome to Softflow"]').count() === 0)
R('errors', errs); await b.close()
