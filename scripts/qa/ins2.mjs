import { chromium, devices } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const UA = { 'ios-safari': devices['iPhone 14 Pro'].userAgent, inapp: devices['iPhone 14 Pro'].userAgent + ' Instagram 300.0.0', 'ios-old': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/108.0.5359.112 Mobile/15E148 Safari/604.1', android: devices['Pixel 7'].userAgent }
const errs = []
for (const [k, ua] of Object.entries(UA)) {
  const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
  const ctx = await b.newContext({ ...d, userAgent: ua, viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { sessionStorage.setItem('sf-intro', '1'); localStorage.setItem('sf-onboarded', '1') })
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(k + e.message)); p.on('console', m => m.type() === 'error' && errs.push(k + m.text()))
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(700)
  if (k === 'ios-safari') { await p.getByText('Keep Softflow on your home screen').evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/install-1-home-card.png' }) }
  await p.getByRole('button', { name: 'Install', exact: true }).first().tap(); await p.waitForTimeout(900); await p.screenshot({ path: `shots/install-2-sheet-${k}.png` })
  if (k === 'ios-safari') { await p.getByRole('button', { name: 'Got it' }).tap(); await p.waitForTimeout(500)
    await p.getByRole('button', { name: 'Dismiss install suggestion' }).tap(); await p.waitForTimeout(400); const gone = await p.getByText('Keep Softflow on your home screen').count(); console.log('dismissed card gone', gone === 0)
    await p.goto('http://localhost:4173/?tab=profile', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); await p.getByText('Install Softflow', { exact: true }).evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/install-3-profile-row.png' })
    await p.goto('http://localhost:4173/install', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000); await p.screenshot({ path: 'shots/install-4-install-page.png', fullPage: true }) }
  await ctx.close()
}
// standalone: hidden
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { sessionStorage.setItem('sf-intro', '1'); localStorage.setItem('sf-onboarded', '1'); Object.defineProperty(navigator, 'standalone', { get: () => true }) })
const p = await ctx.newPage(); await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(700)
console.log('standalone card count', await p.getByText('Keep Softflow on your home screen').count())
await p.goto('http://localhost:4173/install', { waitUntil: 'networkidle' }); await p.waitForTimeout(800); console.log('standalone install page', await p.getByText('Softflow is on this device').count())
console.log('errors', errs); await b.close()
