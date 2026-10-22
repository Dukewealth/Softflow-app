// QA: fresh install → skip onboarding → Home welcome card (EN/FR/ES) + web notification once; legacy user sees nothing. Usage: node scripts/qa-welcome.mjs <url> <tag>
import { chromium } from 'playwright-core'
const [U = 'http://localhost:4173', tag = 'local'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), r = {}
for (const lang of ['en', 'fr', 'es']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: lang })
  if (lang === 'en') await c.grantPermissions(['notifications'], { origin: U })
  const p = await c.newPage(); await p.goto(`${U}/?lang=${lang}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
  await p.evaluate(() => localStorage.setItem('sf-profile', JSON.stringify({ name: 'Amara' })))
  await p.getByRole('button', { name: /^(Skip|Passer|Saltar)$/ }).click(); await p.waitForTimeout(2500)
  const card = p.locator('#welcome'); r[lang] = await card.innerText().catch(() => 'MISSING')
  await card.scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `shots/welcome/${tag}-card-${lang}.png` })
  if (lang === 'en') { r.state = await p.evaluate(() => localStorage.getItem('sf-welcome')); await p.waitForTimeout(+process.env.WAIT || 64000)
    r.webNote = await p.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map(n => n.title + ' | ' + n.body))
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2000); r.afterReload = await p.evaluate(() => localStorage.getItem('sf-welcome'))
    await p.locator('#welcome button[aria-label]').first().click(); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500); r.cardAfterDismiss = await p.locator('#welcome').count() }
  await c.close() }
{ const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(() => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.clear(); localStorage.setItem('sf-onboarded', '1'); localStorage.setItem('sf-profile', '{"name":"Old"}') } })
  const p = await c.newPage(); await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); r.legacy = [await p.locator('#welcome').count(), await p.evaluate(() => localStorage.getItem('sf-welcome'))]; await c.close() }
console.log(JSON.stringify(r, null, 1)); await b.close()
