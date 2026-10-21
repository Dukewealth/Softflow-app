// Screenshot the "Share anonymous usage" switch in Profile (EN/FR/ES) and onboarding's last step. Usage: node scripts/qa-usage-shot.mjs <url> <tag>
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const [U = 'http://localhost:4173', tag = 'local'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const [lang, tz] of [['en', 'America/New_York'], ['fr', 'Europe/Paris'], ['es', 'America/Mexico_City']]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: tz })
  await c.addInitScript(([s, l]) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', l) }, [seed, lang])
  const p = await c.newPage(); await p.goto(U + '/?tab=profile', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  const el = p.locator('#usage'); await el.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 120)); await p.waitForTimeout(500)
  await p.screenshot({ path: `shots/analytics/${tag}-profile-${lang}.png` })
  const before = await p.evaluate(() => localStorage.getItem('sf-analytics')); await el.getByRole('button').click(); await p.waitForTimeout(400)
  console.log(lang, tz, 'default:', (await el.innerText()).split('\n').slice(-2).join(' | '), '| saved after tap:', before, '->', await p.evaluate(() => localStorage.getItem('sf-analytics')))
  await c.close() }
{ const c = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, timezoneId: 'Africa/Accra' }); const p = await c.newPage(); await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
  await p.getByRole('button', { name: /begin/i }).click(); await p.waitForTimeout(500); await p.locator('#ob-name').fill('Ama'); for (let i = 0; i < 2; i++) { await p.getByRole('button', { name: /^Continue$/ }).click(); await p.waitForTimeout(700) }
  await p.screenshot({ path: `shots/analytics/${tag}-onboarding-nudges.png`, fullPage: true }); await c.close() }
await b.close()
