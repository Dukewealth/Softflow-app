import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
const B = 'http://localhost:4173'
await p.goto(`${B}/?tab=pulse`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
await p.screenshot({ path: 'shots/pulse.png' }); await p.screenshot({ path: 'shots/pulse-full.png', fullPage: true })
await p.getByRole('tab', { name: /Rest/ }).click(); await p.waitForTimeout(900); await p.screenshot({ path: 'shots/pulse-filter-rest.png', fullPage: true })
await p.goto(`${B}/install`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800); await p.screenshot({ path: 'shots/install.png' })
console.log('errors:', errs); await b.close()
