import { chromium } from 'playwright-core'
import { seed } from './seed.mjs'
const U = process.argv[2] || 'http://localhost:4174'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
const ctx = async ({ lang = 'en', tz = 'America/New_York', w = 390, h = 844, gate = false, locale = 'en-US' }) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, timezoneId: tz, locale })
  await c.addInitScript(([s, lang, gate]) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear()
    for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', lang)
    const old = Date.now() - 9 * 864e5
    localStorage.setItem('sf-trial-marker', JSON.stringify({ v: 1, first: old, trial: 0 }))
    localStorage.setItem('sf-gate', JSON.stringify(gate ? { first: old, sessions: 1, last: old, shown: 0, dismissed: 0 } : { first: Date.now(), sessions: 0, last: null, shown: 0, dismissed: 0 })) }, [seed, lang, gate])
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return [c, p] }
const shot = (p, n, full = true) => p.screenshot({ path: `shots/phaseB/${n}.png`, fullPage: full })
for (const [lang, tz, locale, n] of [['en', 'America/New_York', 'en-US', 'plans-en-US'], ['en', 'Africa/Accra', 'en-US', 'plans-en-GH'], ['fr', 'Europe/Paris', 'fr-FR', 'plans-fr-FR'], ['es', 'America/Mexico_City', 'es-MX', 'plans-es-MX'], ['en', 'Asia/Kolkata', 'en-IN', 'plans-en-IN']]) {
  const [c, p] = await ctx({ lang, tz, locale }); await p.goto(U + '/plans', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200); await shot(p, n)
  if (n === 'plans-en-GH') { await p.getByRole('tab', { name: /Yearly/ }).click(); await p.waitForTimeout(600); await shot(p, 'plans-en-GH-yearly') }
  console.log(n, (await p.locator('main').first().innerText()).match(/[^\n]*(GH₵|\$|€|₹|MX)[^\n]*/g)?.slice(0, 3).join(' | ')); await c.close() }
{ const [c, p] = await ctx({ w: 1280, h: 800 }); await p.goto(U + '/plans', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200); await shot(p, 'plans-wide'); await c.close() }
// soft gate on Home (9 days, 2nd session)
for (const lang of ['en', 'fr', 'es']) { const [c, p] = await ctx({ lang, gate: true }); await p.goto(U + '/?tab=pulse', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500)
  const seen = await p.getByRole('dialog').count(); console.log('gate', lang, seen ? 'shown' : 'NOT shown'); await shot(p, 'gate-' + lang, false)
  if (lang === 'en' && seen) { await p.getByRole('button', { name: 'Create account' }).click(); await p.waitForTimeout(900); await shot(p, 'account-sheet', false) }
  await c.close() }
// gate must not show in a first week / on relief tab
{ const [c, p] = await ctx({}); await p.goto(U + '/?tab=pulse', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); console.log('new user gate:', await p.getByRole('dialog').count() ? 'SHOWN (bad)' : 'not shown'); await c.close() }
{ const [c, p] = await ctx({ gate: true }); await p.goto(U + '/?tab=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); console.log('relief tab gate:', await p.getByRole('dialog').count() ? 'SHOWN (bad)' : 'not shown'); await c.close() }
// Profile section
{ const [c, p] = await ctx({}); await p.goto(U + '/?tab=profile', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); const el = p.getByText('Plans & account').first(); await el.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -60)); await p.waitForTimeout(600); await shot(p, 'profile-plans', false); await c.close() }
console.log('page errors', errs.length, errs.slice(0, 3).join(' | '))
await b.close()
