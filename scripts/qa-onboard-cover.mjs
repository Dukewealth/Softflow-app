// QA: onboarding must hide the app completely (no Home in the DOM, nothing but onboarding at any point on screen),
// including with an emulated keyboard (shrunk viewport) and the page scrolled. Usage: node scripts/qa-onboard-cover.mjs <url> <tag>
import { chromium } from 'playwright-core'
const [U = 'http://localhost:4173', tag = 'local'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const bad = [], good = []
const BEGIN = { en: /begin/i, fr: /parti/i, es: /Empecemos/i }, HOME = { en: /Take me home/, fr: /^Retour à l/, es: /^Volver al inicio/ }, FIN = { en: /^Finish$/, fr: /^Terminer$/, es: /^Terminar$/ }, CONT = { en: /^Continue$/, fr: /^Continuer$/, es: /^Continuar$/ }
const probe = async (p, where) => { const r = await p.evaluate(() => {
  const leak = !!document.querySelector('nav, main'); const dlg = document.querySelector("[aria-modal=true]"); const out = []
  for (let y = 2; y < innerHeight; y += 37) for (let x = 3; x < innerWidth; x += 47) { const e = document.elementFromPoint(x, y); if (e && !e.closest("[role=dialog], #boot") && e !== document.body && e !== document.documentElement) out.push(`${x},${y}:${e.tagName}.${(e.className || '').toString().slice(0, 30)}`) }
  const bg = document.body ? getComputedStyle(document.body).backgroundColor : "rgb(245, 243, 248)", dbg = dlg ? getComputedStyle(dlg).backgroundColor : "none"
  return { leak, out: out.slice(0, 4), bg, dbg, homeText: /Today for you|Rituals for today/.test((document.body?.innerText || "")) } })
  const okk = !r.leak && !r.out.length && !r.homeText && /245, 243, 248/.test(r.bg) && (/245, 243, 248/.test(r.dbg) || r.dbg === "none"); (okk ? good : bad).push(`${where} ${okk ? 'covered' : JSON.stringify(r)}`) }
for (const lang of ['en', 'fr', 'es']) for (const [w, h, kh] of [[390, 844, 470], [360, 740, 400], [768, 1024, 700]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: true })
  await c.addInitScript(l => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('sf-lang', l) }, lang)
  const p = await c.newPage(); p.on('pageerror', e => bad.push(`${lang} pageerror ${e.message}`))
  await p.goto(U + '/', { waitUntil: 'commit' }); for (const t of [50, 200, 500, 1200]) { await p.waitForTimeout(t); await probe(p, `${lang} ${w}x${h} load+${t}ms`) }
  await p.waitForLoadState('networkidle'); await p.getByRole('button', { name: BEGIN[lang] }).click(); await p.waitForTimeout(700)
  const inp = p.locator('#ob-name'); await inp.tap(); await p.setViewportSize({ width: w, height: kh }); await p.waitForTimeout(500)
  await inp.pressSequentially('Amara', { delay: 50 }); await probe(p, `${lang} ${w} keyboard`)
  for (const dy of [400, -800, 2000]) { await p.mouse.wheel(0, dy); await p.evaluate(d => scrollBy(0, d), dy); await p.waitForTimeout(250); await probe(p, `${lang} ${w} keyboard scrolled ${dy}`) }
  if (w === 390 || w === 360) await p.screenshot({ path: `shots/name/${tag}-${lang}-${w}-keyboard.png` })
  await p.locator('input[type=file]').first().setInputFiles('public/icon-192.png'); await p.waitForTimeout(900); await probe(p, `${lang} ${w} after photo`)
  await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400); await probe(p, `${lang} ${w} keyboard closed`)
  await inp.press('Enter'); await p.waitForTimeout(700); await p.getByRole('button', { name: CONT[lang] }).click(); await p.waitForTimeout(700)
  await p.getByRole('button', { name: FIN[lang] }).click(); await p.waitForTimeout(800); await probe(p, `${lang} ${w} done screen`)
  await p.getByRole('button', { name: HOME[lang] }).click(); await p.waitForTimeout(1600)
  const g = await p.locator('main:not([hidden])').first().innerText(); (g.includes('Amara') ? good : bad).push(`${lang} ${w} Home greets Amara: ${g.split('\n').slice(0, 2).join(' | ')}`)
  if (w === 390) await p.screenshot({ path: `shots/name/${tag}-${lang}-home-after.png` })
  await c.close() }
console.log('GOOD', good.length); console.log('BAD\n' + bad.join('\n')); await b.close()
