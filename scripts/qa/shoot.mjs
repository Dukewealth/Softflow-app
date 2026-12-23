import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
const B = 'http://localhost:4173'
for (const t of ['pulse', 'rhythm', 'relief', 'haven']) {
  await p.goto(`${B}/?tab=${t}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
  await p.screenshot({ path: `shots/${t}.png` }); await p.screenshot({ path: `shots/${t}-full.png`, fullPage: true })
}
await p.goto(`${B}/?tab=pulse`, { waitUntil: 'networkidle' }); await p.getByText('Check in', { exact: true }).click(); await p.waitForTimeout(800); await p.screenshot({ path: 'shots/pulse-checkin.png' })
await p.goto(`${B}/?tab=relief`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
const exam = p.locator('[data-shot=exam]'); await exam.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 40)); await p.waitForTimeout(600)
await p.screenshot({ path: 'shots/exam-0-intro.png' })
await p.getByLabel('Begin self-exam').click(); await p.waitForTimeout(1200)
for (let i = 1; i <= 5; i++) { await p.screenshot({ path: `shots/exam-${i}.png` }); await p.getByText(/Mark as done|Done/).first().click(); await p.waitForTimeout(1000) }
await p.getByText('What’s usually normal').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 160)); await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/exam-6-complete.png' })
await p.getByText('What’s usually normal').click(); await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/exam-7-flipped.png' })
await p.goto(`${B}/?tab=pulse&ioshint`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/install-ios-hint.png' })
console.log('errors:', errs); await b.close()
