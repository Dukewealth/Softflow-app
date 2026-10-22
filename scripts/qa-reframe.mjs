// Full-page shots of every screen at phone + tablet, en/fr/es. Usage: node scripts/qa-reframe.mjs <url> <tag> [langs]
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const [U = 'http://localhost:4173', tag = 'after', langs = 'en'] = process.argv.slice(2)
const PAGES = [['home', '/?tab=pulse'], ['rhythm', '/?tab=rhythm'], ['haven', '/?tab=haven'], ['care', '/?tab=relief&view=relief'], ['learn', '/?tab=relief&view=learn'], ['breast', '/?tab=relief&view=breast'], ['profile', '/?tab=profile']]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const errs = []
for (const lang of langs.split(',')) for (const [vw, vh, dev] of [[390, 844, 'phone'], [820, 1180, 'tablet']]) {
  const c = await b.newContext({ viewport: { width: vw, height: vh } })
  await c.addInitScript(([s, l]) => { localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', l) }, [seed, lang])
  const p = await c.newPage(); p.on('pageerror', e => errs.push(`${lang} ${dev} ${e.message}`))
  for (const [n, path] of PAGES) { await p.goto(U + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500)
    if (n === 'breast') { await p.getByRole('button', { name: /start your check|commence|comienza|empieza/i }).first().click().catch(() => {}); await p.waitForTimeout(800) }
    await p.screenshot({ path: `shots/reframe/${tag}-${lang}-${dev}-${n}.png`, fullPage: true })
    if (n === 'home') { const lb = p.getByRole('button', { name: /change language|changer de langue|cambiar idioma/i }); await lb.click(); await p.waitForTimeout(400)
      await p.screenshot({ path: `shots/lang/${tag}-${lang}-${dev}-open.png`, clip: { x: 0, y: 0, width: vw, height: 320 } }); await p.keyboard.press('Escape') } }
  // onboarding (fresh user)
  const o = await b.newContext({ viewport: { width: vw, height: vh } }); await o.addInitScript(l => { localStorage.clear(); localStorage.setItem('sf-lang', l) }, lang)
  const q = await o.newPage(); q.on('pageerror', e => errs.push(`${lang} ${dev} onboarding ${e.message}`)); await q.goto(U + '/', { waitUntil: 'networkidle' }); await q.waitForTimeout(3500)
  await q.getByRole('button', { name: /begin|commencer|empezar|comenzar/i }).first().click().catch(() => {}); await q.waitForTimeout(1200)
  await q.screenshot({ path: `shots/reframe/${tag}-${lang}-${dev}-onboarding-1.png` }); await o.close(); await c.close() }
await b.close(); console.log('pageerrors:', errs.length ? errs : 'none')
