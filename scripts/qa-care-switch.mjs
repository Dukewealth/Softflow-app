// Care pane switching test: Relief -> Learn -> Breast check -> Relief, phone + tablet, en/fr/es. Fails on blank pane, page error or console error.
// Usage: node scripts/qa-care-switch.mjs <url> [tag]
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const [U = 'http://localhost:4173', tag = 'run'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const errs = []; const fails = []
const NAMES = { en: ['Relief', 'Learn', 'Breast check'], fr: null, es: null }
for (const lang of ['en', 'fr', 'es']) for (const [vw, vh, dev, ua] of [[390, 844, 'phone', 'Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36'], [820, 1180, 'tablet']]) {
  const c = await b.newContext({ viewport: { width: vw, height: vh }, userAgent: ua })
  await c.addInitScript(([s, l]) => { if (sessionStorage.getItem('qa')) return; sessionStorage.setItem('qa', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', l) }, [seed, lang])
  const p = await c.newPage(); const tagd = `${lang} ${dev}`
  p.on('pageerror', e => errs.push(`${tagd} pageerror ${e.message}`)); p.on('console', m => { if (m.type() === 'error') errs.push(`${tagd} console ${m.text().slice(0, 200)}`) })
  await p.goto(U + '/?tab=relief&view=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500)
  for (const [i, name] of [['learn', 'learn'], ['breast', 'breast'], ['relief', 'relief'], ['breast', 'breast2'], ['learn', 'learn2']]) {
    const t0 = Date.now(); await p.locator(`#care-tab-${i}`).click(); await p.waitForTimeout(400)
    let len = 0; for (let k = 0; k < 30; k++) { len = await p.evaluate(() => (document.getElementById('care-panel')?.innerText || '').length); if (len > 400) break; await p.waitForTimeout(200) }
    const ms = Date.now() - t0; console.log(tagd, name, 'text', len, 'ms', ms)
    if (len < 400) fails.push(`${tagd} ${name} blank (${len} chars)`)
    if (lang === 'en') await p.screenshot({ path: `shots/care-switch/${tag}-${dev}-${name}.png` }) }
  await c.close() }
await b.close(); console.log('errors:', errs.length ? [...new Set(errs)] : 'none'); console.log('fails:', fails.length ? fails : 'none'); process.exit(errs.length || fails.length ? 1 : 0)
