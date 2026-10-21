// QA: full onboarding in EN/FR/ES + key flows. Usage: node scripts/qa-flows.mjs <url>
import { chromium } from 'playwright-core'
const U = process.argv[2] || 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const log = [], bad = []
const ok = (c, m) => { (c ? log : bad).push(m) }
const L = { en: { begin: /begin/i, cont: /^Continue$/, back: /^Back$/, finish: /^Finish$/, home: /Take me home/, notsure: /Not sure/, skip: /^Skip$/ },
  fr: { begin: /parti/i, cont: /^Continuer$/, back: /^Retour$/, finish: /^Terminer$/, home: /^Retour à l/, notsure: /Pas s/i, skip: /Passer/ },
  es: { begin: /Empecemos/i, cont: /^Continuar$/, back: /^Atrás$|^Volver$/, finish: /^Terminar$|^Finalizar$/, home: /^Volver al inicio/, notsure: /No estoy/i, skip: /Omitir|Saltar/ } }
const fresh = async (lang, w = 390, h = 844) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 600 })
  await c.addInitScript(l => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('sf-lang', l) }, lang)
  const p = await c.newPage(); p.on('pageerror', e => bad.push(`[${lang}] pageerror ${e.message}`)); p.on('console', m => m.type() === 'error' && !/favicon|net::ERR/.test(m.text()) && bad.push(`[${lang}] console ${m.text().slice(0, 160)}`)); return [c, p] }
for (const lang of ['en', 'fr', 'es']) {
  const t = L[lang]; const [c, p] = await fresh(lang)
  await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(900)
  await p.getByRole('button', { name: t.begin }).click(); await p.waitForTimeout(600)
  const inp = p.locator('#ob-name'); ok(await p.getByRole('button', { name: t.cont }).isDisabled(), `[${lang}] Continue disabled with empty name`)
  await inp.pressSequentially('  renée   muñoz ', { delay: 30 }); await inp.blur(); ok(await inp.inputValue() === 'renée muñoz', `[${lang}] name tidied on blur: "${await inp.inputValue()}"`)
  await p.locator('input[type=file]').first().setInputFiles('public/icon-192.png').catch(e => bad.push('upload ' + e.message)); await p.waitForTimeout(1200)
  ok(await p.locator('img[src^="data:"], img[src^="blob:"]').count() > 0, `[${lang}] photo upload shows preview`)
  await p.screenshot({ path: `shots/sweep/ob-${lang}-name.png` })
  await inp.focus(); await inp.press('Enter'); await p.waitForTimeout(800); ok(await p.locator('input[type=date]').count() === 1, `[${lang}] Enter advances to period step`)
  await p.getByRole('button', { name: t.back }).click(); await p.waitForTimeout(700); ok(await p.locator('#ob-name').inputValue() === 'renée muñoz', `[${lang}] Back keeps the name`)
  await p.getByRole('button', { name: t.cont }).click(); await p.waitForTimeout(700)
  const d = p.locator('input[type=date]'); const fut = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10)
  await d.fill(fut); await p.waitForTimeout(300); ok(await p.getByRole('alert').count() === 1, `[${lang}] future date rejected`)
  const past = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10); await d.fill(past); await p.waitForTimeout(300); ok(await p.getByRole('alert').count() === 0, `[${lang}] valid date accepted`)
  await p.screenshot({ path: `shots/sweep/ob-${lang}-period.png` })
  await p.getByRole('button', { name: t.cont }).click(); await p.waitForTimeout(700); await p.screenshot({ path: `shots/sweep/ob-${lang}-nudges.png` })
  await p.getByRole('button', { name: t.finish }).click(); await p.waitForTimeout(900); await p.screenshot({ path: `shots/sweep/ob-${lang}-done.png` })
  ok((await p.locator('h1').first().innerText()).includes('renée muñoz'), `[${lang}] done screen greets by name`)
  await p.getByRole('button', { name: t.home }).click(); await p.waitForTimeout(1800)
  const home = await p.locator('body').innerText(); ok(home.includes('renée muñoz'), `[${lang}] Home greeting shows name`)
  const st = await p.evaluate(() => [JSON.parse(localStorage.getItem('sf-profile')).name, JSON.parse(localStorage.getItem('sf-cycle') || '{}').periods?.length])
  ok(st[0] === 'renée muñoz' && st[1] === 1, `[${lang}] saved name + period ${JSON.stringify(st)}`)
  await p.screenshot({ path: `shots/sweep/home-${lang}.png` })
  await c.close()
}
// skip on step 1, skip with name on step 2
{ const [c, p] = await fresh('en'); await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800); await p.getByRole('button', { name: /^Skip$/ }).click(); await p.waitForTimeout(1200)
  ok(await p.locator('#ob-name').count() === 0 && /love/i.test(await p.locator('body').innerText()), 'skip at welcome → Home with "love"'); await c.close() }
{ const [c, p] = await fresh('en'); await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800); await p.getByRole('button', { name: /begin/i }).click(); await p.waitForTimeout(500)
  await p.locator('#ob-name').fill('Ama  '); await p.getByRole('button', { name: /^Skip$/ }).click(); await p.waitForTimeout(1200)
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile')).name)) === 'Ama', 'skip on name step keeps tidied name')
  // Profile edit
  await p.goto(U + '/?tab=profile', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  await p.getByRole('button', { name: /Edit your name/ }).click(); await p.waitForTimeout(400); const e = p.getByRole('textbox', { name: 'Your name' }).first()
  ok(await e.getAttribute('autocapitalize') === 'words', 'Profile name field autocapitalize=words')
  await e.fill(''); await e.pressSequentially('Zoë 💜  ', { delay: 30 }); await e.press('Enter'); await p.waitForTimeout(600)
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile')).name)) === 'Zoë 💜', 'Profile edit saves via Enter, tidied')
  await p.getByRole('button', { name: /Edit your name/ }).click(); await p.waitForTimeout(300); await p.getByRole('textbox', { name: 'Your name' }).first().fill('   '); await p.locator('h1').first().click(); await p.waitForTimeout(500)
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile')).name)) === 'Zoë 💜', 'blank edit keeps old name')
  await p.screenshot({ path: 'shots/sweep/profile-name.png' })
  // key routes render without errors
  for (const r of ['/?tab=pulse', '/?tab=rhythm', '/?tab=relief', '/?tab=haven', '/plans', '/help', '/learn/', '/fr/learn/', '/es/learn/', '/privacy', '/support', '/install']) {
    const res = await p.goto(U + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200); const txt = (await p.locator('body').innerText()).length
    ok(res.status() < 400 && txt > 200, `route ${r} ${res.status()} text=${txt}`) }
  await c.close() }
console.log('PASS\n ' + log.join('\n ')); console.log('FAIL\n ' + bad.join('\n ')); await b.close()
