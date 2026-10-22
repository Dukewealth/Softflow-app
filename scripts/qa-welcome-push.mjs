// QA: fresh install → onboarding skipped → warm pre-prompt → (tap) Notification.requestPermission → SW showNotification within seconds, no Home card.
// Denied → no system note, quiet Home card. Usage: node scripts/qa-welcome-push.mjs <url>
import { chromium } from 'playwright-core'
const [U = 'http://localhost:4173'] = process.argv.slice(2), r = {}, fail = []
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const spy = mode => () => { window.__calls = []; const P = { v: 'default' }
  Object.defineProperty(Notification, 'permission', { get: () => P.v })
  Notification.requestPermission = async () => { window.__calls.push('requestPermission'); P.v = MODE; return P.v }
  const o = ServiceWorkerRegistration.prototype.showNotification; ServiceWorkerRegistration.prototype.showNotification = function (t, opt) { window.__calls.push('show:' + t + '|' + opt.icon + '|' + opt.badge); return Promise.resolve() } }
for (const [lang, mode] of [['en', 'granted'], ['fr', 'granted'], ['es', 'granted'], ['en', 'denied']]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang })
  await c.addInitScript(`(${spy.toString().replace('MODE', JSON.stringify(mode))})()()`.replace('MODE', JSON.stringify(mode)))
  const p = await c.newPage(); await p.goto(`${U}/?lang=${lang}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
  await p.evaluate(() => localStorage.setItem('sf-profile', JSON.stringify({ name: 'Amara' })))
  await p.getByRole('button', { name: /^(Skip|Passer|Saltar)$/ }).click(); await p.waitForTimeout(2000)
  const ask = p.locator('#notify-ask'); const askText = await ask.innerText().catch(() => 'MISSING')
  const before = await p.evaluate(() => window.__calls.length)
  await p.screenshot({ path: `shots/welcome/push-ask-${lang}-${mode}.png` })
  await ask.locator('button').first().click(); await p.waitForTimeout(6500)
  const calls = await p.evaluate(() => window.__calls), card = await p.locator('#welcome').count(), st = await p.evaluate(() => localStorage.getItem('sf-welcome'))
  r[lang + '-' + mode] = { askText: askText.split('\n')[0], promptBeforeTap: before, calls, card, st }
  if (askText === 'MISSING' || before) fail.push(lang + mode + ' ask')
  if (mode === 'granted' && (!calls.includes('requestPermission') || !calls.some(x => x.startsWith('show:') && x.includes('/icon-192.png')) || card)) fail.push(lang + ' granted')
  if (mode === 'denied' && (calls.some(x => x.startsWith('show:')) || !card)) fail.push('denied')
  await c.close() }
console.log(JSON.stringify(r, null, 1)); console.log(fail.length ? 'FAIL ' + fail : 'PASS'); await b.close(); process.exit(fail.length ? 1 : 0)
