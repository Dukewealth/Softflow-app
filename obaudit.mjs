import { chromium, devices } from 'playwright-core'
const U = 'http://localhost:4173', out = process.argv[2] || ''
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const SZ = [[360, 640], [375, 667], [390, 844], [430, 932]], UAS = { ios: devices['iPhone 14 Pro'].userAgent, android: devices['Pixel 7'].userAgent }
const res = [], errs = []
const vis = (p, loc) => loc.evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 })
const stepIdx = p => p.evaluate(() => document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow') ?? 'done')
for (const [w, h] of SZ) for (const [os, ua] of Object.entries(UAS)) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, userAgent: ua, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  await ctx.addInitScript(() => sessionStorage.setItem('sf-intro', '1'))
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(600)
  const r = { size: `${w}x${h}`, os, cut: [] }
  const primary = () => p.getByRole('dialog', { name: 'Welcome to Softflow setup' }).locator('button.flex-1').last()
  for (let s = 0; s < 5; s++) { await p.waitForTimeout(700); if (!(await vis(p, primary()))) r.cut.push(s)
    if (w === 375 && os === 'ios') await p.screenshot({ path: `shots/onboard-fix-${out}375-step${s}.png` })
    if (s === 1) { await p.getByLabel('Your name').fill('Cheensum')
      await p.setViewportSize({ width: w, height: h - 290 }); await p.getByLabel('Your name').focus(); await p.waitForTimeout(500)
      r.kbInput = await vis(p, p.getByLabel('Your name')); r.kbNext = await vis(p, primary()); if (w === 375 && os === 'ios') await p.screenshot({ path: `shots/onboard-fix-${out}375-keyboard.png` })
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300) }
    if (s === 2) { const f = new Date(Date.now() + 5 * 864e5).toLocaleDateString('en-CA'); await p.getByLabel('First day of your last period').fill(f); await p.waitForTimeout(200); r.futureAccepted = (await p.getByText(/^Started /).count() > 0) ? 'yes' : (await p.getByRole('alert').count() ? 'rejected+hint' : 'rejected')
      const d9 = new Date(Date.now() - 9 * 864e5).toLocaleDateString('en-CA'); await p.getByLabel('First day of your last period').fill(d9) }
    if (s === 4) break
    if (s === 1 && w === 390) { const before = await stepIdx(p); await primary().dblclick(); await p.waitForTimeout(900); r.doubleTap = `${before}->${await stepIdx(p)}`; if ((await stepIdx(p)) === '4') { await p.getByRole('button', { name: 'Back' }).click(); await p.waitForTimeout(700) } continue }
    await primary().tap() }
  if (r.doubleTap && (await stepIdx(p)) !== 'done') { while ((await stepIdx(p)) !== 'done') { await primary().tap(); await p.waitForTimeout(700) } }
  await p.waitForTimeout(400); await primary().tap(); await p.waitForTimeout(1500)
  r.home = await p.getByText(/So glad you’re here/).count() > 0
  r.name = await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile') || '{}').name); r.periods = await p.evaluate(() => (JSON.parse(localStorage.getItem('sf-cycle') || '{}').periods || []).map(x => x.start))
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(500); r.reappears = await p.getByRole('dialog', { name: 'Welcome to Softflow setup' }).count()
  res.push(r); await ctx.close()
}
console.table(res.map(r => ({ ...r, cut: r.cut.join(','), periods: r.periods.join(',') }))); console.log('errors', errs.slice(0, 5)); await b.close()
