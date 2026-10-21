import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const K = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const mk = (lens, endAgo) => { let d = new Date(); d.setDate(d.getDate() - endAgo); const out = [d]; for (const l of [...lens].reverse()) { d = new Date(d); d.setDate(d.getDate() - l); out.unshift(d) } return out.map((x, i) => ({ id: 'p' + i, start: K(x), end: K(new Date(x.getFullYear(), x.getMonth(), x.getDate() + 4)), flow: 'Medium', symptoms: [], note: '' })) }
const cases = { steady: mk([28, 29, 28, 28, 27, 28], 9), irregular: mk([24, 38, 27, 41, 30], 6), new: mk([], 4) }
const errs = []
for (const [name, periods] of Object.entries(cases)) for (const lang of name === 'steady' ? ['en', 'fr', 'es'] : ['en']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await c.addInitScript(([p, l]) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('sf-lang', l); localStorage.setItem('sf-onboarded', '1'); localStorage.setItem('sf-name-set', '1')
    localStorage.setItem('sf-profile', JSON.stringify({ name: 'Amara', cycleLen: 28, periodLen: 5 })); localStorage.setItem('sf-cycle', JSON.stringify({ periods: p, ovulations: [], signs: {} })) }, [periods, lang])
  const p = await c.newPage(); p.on('pageerror', e => errs.push(`${name} ${lang} ${e.message}`))
  await p.goto('http://localhost:4199/?tab=rhythm', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500)
  const card = p.locator('text=/Your next period|Tes prochaines|Tu próximo/').first()
  await card.scrollIntoViewIfNeeded().catch(() => errs.push(name + ' no card')); await p.evaluate(() => scrollBy(0, 120)); await p.waitForTimeout(600)
  await p.screenshot({ path: `shots/predict/cycle-${name}-${lang}.png` })
  const w = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); if (w) errs.push(name + lang + ' sideways scroll')
  for (const t of ['pulse', 'relief', 'haven', 'profile']) { await p.goto('http://localhost:4199/?tab=' + t, { waitUntil: 'networkidle' }); await p.waitForTimeout(800) }
  await c.close() }
console.log('errors:', errs); await b.close()
