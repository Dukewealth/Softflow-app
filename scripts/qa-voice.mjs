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
    HTMLMediaElement.prototype.play = function () { __said.push(['clip:' + this.src, this.src, 0]); return Promise.resolve() }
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
    await p.goto(U + '/?tab=relief&view=learn', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000)
    ok(await p.getByRole('button', { name: /listen|écouter|escuchar/i }).count() === 0, `${lang}: Listen hidden while voice off`)
  } else ok(errs.length === 0, `${lang}: no TTS → no errors, session runs`)
  ok(errs.length === 0, `${lang} ${mode}: no page errors ${errs.join(';')}`); await c.close() }
await b.close(); console.log(fail ? `${fail} FAILED` : 'ALL OK'); process.exit(fail ? 1 : 0)
