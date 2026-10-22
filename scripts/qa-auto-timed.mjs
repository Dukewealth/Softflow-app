// Hands-free timed cards: Breast check step timer ends -> marked done + next step slides in and speaks (fake clock).
import { chromium } from 'playwright-core'
import { seed } from './i18n/seed.mjs'
const U = process.argv[2] || 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); let fail = 0
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fail++ }
const c = await b.newContext({ viewport: { width: 390, height: 844 } })
await c.addInitScript(s => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-lang', 'en') }
  window.__said = []; HTMLMediaElement.prototype.play = function () { window.__a = this; if (!this.src.startsWith('data:')) __said.push(this.src); return Promise.resolve() }; HTMLMediaElement.prototype.pause = function () {} }, seed)
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.install()
await p.goto(U + '/?tab=relief&view=breast'); await p.clock.runFor(4000)
await p.getByRole('button', { name: /Start your check/ }).click(); await p.clock.runFor(1000)
ok(await p.getByText('Step 1 of 5').count() > 0 && (await p.evaluate(() => __said.length)) === 1, 'step 1 speaks on Start')
await p.evaluate(() => __a.onended?.()); await p.clock.runFor(62000)
ok(await p.getByText('Step 2 of 5').count() > 0, 'after 1 min + pause: step 2 shown, no tap')
ok((await p.evaluate(() => __said.length)) === 2, 'step 2 clip auto-played')
ok(JSON.parse(await p.evaluate(() => localStorage.getItem('sf-exam-done'))).includes('mirror'), 'step 1 marked done')
await p.getByRole('button', { name: 'Pause guided play' }).click(); await p.evaluate(() => __a.onended?.()); await p.clock.runFor(70000)
ok(await p.getByText('Step 2 of 5').count() > 0, 'paused: stays on step 2')
ok(errs.length === 0, 'no page errors ' + errs.join(';')); await b.close(); console.log(fail ? `${fail} FAILED` : 'ALL OK'); process.exit(fail ? 1 : 0)
