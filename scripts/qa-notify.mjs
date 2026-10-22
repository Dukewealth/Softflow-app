// QA for daily check-ins: Profile settings screenshots (web + stubbed Android bridge), prefs migration and deep links. Usage: node scripts/qa-notify.mjs <url> <tag>
import { chromium } from 'playwright-core'
const [U = 'http://localhost:4173', tag = 'local'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = async (init, android) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'America/Los_Angeles',
  ...(android ? { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36' } : {}) })
  await c.addInitScript(([s, a]) => { if (a) window.androidBridge = { postMessage: () => {} }; if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear()
    localStorage.setItem('sf-onboarded', '1'); localStorage.setItem('sf-profile', JSON.stringify({ name: 'Amara' })); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v) }, [init, android]); return c }
const shot = async (c, name, lang = 'en') => { const p = await c.newPage(); await p.goto(`${U}/?tab=profile&lang=${lang}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  const card = p.locator('section, div').filter({ has: p.getByRole('switch', { name: /Daily check-ins|Petits mots|Mensajes del día/ }) }).last()
  await card.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 160)); await p.waitForTimeout(500)
  await p.screenshot({ path: `shots/notify/${tag}-${name}.png` }); return p }
const r = {}
{ const c = await ctx({}, false); const p = await shot(c, 'settings-web'); r.webDefault = await p.evaluate(() => JSON.parse(localStorage.getItem('sf-notify')))
  r.webNote = await p.getByText('Daily check-ins need the Softflow Android app.', { exact: false }).count()
  await p.getByRole('switch', { name: 'Afternoon check-in' }).click(); r.afternoonOff = await p.evaluate(() => JSON.parse(localStorage.getItem('sf-notify')).slots.afternoon)
  await p.evaluate(() => dispatchEvent(new CustomEvent('sf-go', { detail: '/?tab=relief&view=learn' }))); await p.waitForTimeout(900)
  r.deepLinkLearn = await p.getByRole('tab', { name: 'Learn', selected: true }).count() || await p.locator('[aria-selected=true], [aria-pressed=true]').filter({ hasText: 'Learn' }).count()
  await p.evaluate(() => dispatchEvent(new CustomEvent('sf-go', { detail: '/?tab=haven&section=grow' }))); await p.waitForTimeout(1800)
  r.deepLinkGrow = await p.evaluate(() => { const g = document.getElementById('grow'); if (!g) return 'missing'; const y = g.getBoundingClientRect().top; return y > -50 && y < innerHeight })
  await c.close() }
{ const c = await ctx({ 'sf-notify': JSON.stringify({ on: false, asked: true, morning: '08:00', afternoon: '13:00', evening: '19:30' }) }, false); const p = await c.newPage(); await p.goto(U + '/?tab=profile', { waitUntil: 'networkidle' })
  r.explicitOffKept = await p.evaluate(() => JSON.parse(localStorage.getItem('sf-notify')).on === false); await c.close() }
{ const c = await ctx({ 'sf-notify': JSON.stringify({ on: false, asked: false, afternoon: '13:00' }) }, false); const p = await c.newPage(); await p.goto(U + '/?tab=profile', { waitUntil: 'networkidle' })
  r.neverAskedNowOn = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('sf-notify')); return x.on === true && x.afternoon === '13:30' }); await c.close() }
for (const lang of ['en', 'fr', 'es']) { const c = await ctx({}, true); await shot(c, `settings-android-${lang}`, lang); await c.close() }
console.log(JSON.stringify(r)); await b.close()
