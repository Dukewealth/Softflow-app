// Guide header + onboarding welcome shots at phone + tablet. Usage: node scripts/qa-guide-headers.mjs <url>
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const [U = 'http://localhost:4173'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const errs = []
for (const [vw, vh, dev] of [[390, 844, 'phone'], [820, 1180, 'tablet']]) {
  const c = await b.newContext({ viewport: { width: vw, height: vh } })
  await c.addInitScript(s => { if (sessionStorage.getItem('qa')) return; sessionStorage.setItem('qa', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)) }, seed)
  const p = await c.newPage(); p.on('pageerror', e => errs.push(`${dev} ${e.message}`))
  for (const sym of ['Headache', 'Low mood', 'Nausea', 'Tender breasts']) {
    await p.goto(U + '/?tab=relief&view=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500)
    await p.getByRole('radio', { name: new RegExp('^' + sym + '$', 'i') }).first().click(); await p.waitForTimeout(1200)
    const bad = await p.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)); if (bad.length) errs.push(`${dev} ${sym} broken ${bad}`)
    await p.screenshot({ path: `shots/guides/${dev}-${sym.replace(' ', '-').toLowerCase()}.png` }) }
  await c.close()
  for (const lang of ['en', 'fr', 'es']) {
    const o = await b.newContext({ viewport: { width: vw, height: vh } }); await o.addInitScript(l => { localStorage.clear(); localStorage.setItem('sf-lang', l) }, lang)
    const q = await o.newPage(); q.on('pageerror', e => errs.push(`${lang} ${dev} ob ${e.message}`)); await q.goto(U + '/', { waitUntil: 'networkidle' }); await q.waitForTimeout(3500)
    const alt = await q.evaluate(() => [...document.images].map(i => i.alt).filter(Boolean)); console.log(lang, dev, alt)
    await q.screenshot({ path: `shots/guides/${dev}-${lang}-onboarding.png` }); await o.close() } }
await b.close(); console.log('errors:', errs.length ? errs : 'none')
