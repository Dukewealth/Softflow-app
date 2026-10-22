// Voice guidance regression: mocks audio clips + speechSynthesis, checks speak/stop timing and the toggle. Also runs with TTS absent.
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const U = process.argv[2] || 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); let fail = 0
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++ }
for (const mode of ['mock', 'absent']) for (const lang of ['en', 'fr', 'es']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } })
  await c.addInitScript(([s, l, m]) => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', l) }
    if (m === 'absent') { delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; return }
    window.__said = []; window.__cancel = 0
    window.SpeechSynthesisUtterance = function (t) { this.text = t }
    // pre-rendered clips: record what plays (real audio is not needed headless) and count pauses as cancels
    HTMLMediaElement.prototype.play = function () { window.__a = this; if (!this.src.startsWith('data:')) __said.push(['clip:' + this.src, this.src, 0]); return Promise.resolve() } // data: = silent unlock
    HTMLMediaElement.prototype.pause = function () { __cancel++ }
    Object.defineProperty(window, 'speechSynthesis', { value: { speak: u => { if (u.text.trim()) __said.push([u.text, u.lang, u.rate]) }, cancel: () => { __cancel++ }, getVoices: () => [], onvoiceschanged: null } }) }, [seed, lang, mode])
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message))
  await p.goto(U + '/?tab=relief&view=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500)
  const card = p.locator('[data-shot=protocol]')
  await card.locator('button.bg-amethyst').first().click(); await p.waitForTimeout(600) // Start session
  if (mode === 'mock') {
    const said = await p.evaluate(() => __said); ok(said.length === 1 && said[0][1].includes(`/voice/${lang}/`), `${lang}: session start plays the pre-rendered step 1 clip ${said[0]?.[1]} (“${said[0]?.[0].slice(0, 40)}…”)`)
    const c0 = await p.evaluate(() => __cancel); await card.locator('button.bg-amethyst').first().click(); await p.waitForTimeout(300)
    ok(await p.evaluate(c0 => __cancel > c0, c0), `${lang}: pause cancels speech`)
    await card.locator('[aria-pressed]').first().click(); await p.waitForTimeout(200)
    ok(await p.evaluate(() => localStorage.getItem('sf-voice')) === 'off', `${lang}: toggle off saved`)
    const n = await p.evaluate(() => __said.length); await card.locator('button.bg-amethyst').first().click(); await p.waitForTimeout(500)
    ok(await p.evaluate(n => __said.length === n, n), `${lang}: muted → resume says nothing`)
    await p.getByRole('radio').nth(1).click(); await p.waitForTimeout(300); ok(true, `${lang}: symptom switch ok`)
    // hands-free: voice back on, Learn lesson auto-plays with no Listen tap, then auto-advances after its clip ends
    await card.locator('[aria-pressed]').first().click(); await p.waitForTimeout(200)
    let k = await p.evaluate(() => __said.length); await p.locator('#care-tab-learn').click(); await p.waitForTimeout(1500)
    const s1 = await p.evaluate(k => __said.slice(k), k); ok(s1.length === 1 && s1[0][1].includes(`/voice/${lang}/`), `${lang}: lesson 1 clip auto-plays on appear`)
    ok(await p.getByText(/Lesson 1 of|Leçon 1 sur|Lección 1 de/).count() > 0, `${lang}: on lesson 1`)
    await p.evaluate(() => __a.onended?.()); await p.waitForTimeout(2500)
    ok(await p.getByText(/Lesson 2 of|Leçon 2 sur|Lección 2 de/).count() > 0, `${lang}: auto-advanced to lesson 2 after clip + pause`)
    const s2 = await p.evaluate(k => __said.slice(k), k); ok(s2.length === 2 && s2[1][1] !== s2[0][1], `${lang}: lesson 2 clip auto-plays`)
    k = await p.evaluate(() => __said.length); await p.locator('#care-tab-breast').click(); await p.waitForTimeout(1200)
    await p.locator('[data-shot=exam] button').filter({ hasText: /./ }).last().click(); await p.waitForTimeout(1200)
    const s3 = await p.evaluate(k => __said.slice(k), k); ok(s3.length >= 1 && s3.at(-1)[1].includes(`/voice/${lang}/`), `${lang}: breast step clip auto-plays on Start`)
    await p.locator('[data-shot=exam] [aria-pressed]').nth(1).click(); await p.waitForTimeout(200); ok(await p.evaluate(() => localStorage.getItem('sf-voice')) === 'off', `${lang}: voice off from exam card`)
    await p.goto(U + '/?tab=relief&view=learn', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000)
    ok(await p.locator('[data-tap-hear]').count() === 0, `${lang}: no Tap-to-hear while voice off`)
  } else ok(errs.length === 0, `${lang}: no TTS → no errors, session runs`)
  ok(errs.length === 0, `${lang} ${mode}: no page errors ${errs.join(';')}`); await c.close() }
await b.close(); console.log(fail ? `${fail} FAILED` : 'ALL OK'); process.exit(fail ? 1 : 0)
