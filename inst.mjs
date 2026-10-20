import { chromium } from 'playwright-core'
const url = process.argv[2]
import fs from 'fs'; const dir = '/tmp/inst-' + Date.now()
const ctx = await chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--bypass-app-banner-engagement-checks'], viewport: { width: 412, height: 900 } }); const b = ctx
await ctx.addInitScript(() => { window.__bip = 0; addEventListener('beforeinstallprompt', () => window.__bip++) })
const p = ctx.pages()[0] || await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(4000)
const c = await ctx.newCDPSession(p)
const ie = await c.send('Page.getInstallabilityErrors')
const man = await c.send('Page.getAppManifest').catch(e => ({ e: e.message }))
const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { ctl: !!navigator.serviceWorker.controller, state: r?.active?.state, scope: r?.scope } })
await p.evaluate(() => { localStorage.setItem('sf-onboarded','1'); sessionStorage.setItem('sf-intro','1') }); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2500)
const hasBip = await p.evaluate(() => !!window.__bip); let prompted = null
if (process.argv[3]) { const pr = p.evaluate(() => new Promise(r => { const e = window.__bip; if (!e) return r('no-bip'); const o = e.prompt.bind(e); e.prompt = () => { r('prompt-called'); return Promise.resolve() } })); await p.getByRole('button', { name: 'Install', exact: true }).first().click(); prompted = await Promise.race([pr, new Promise(r => setTimeout(() => r('timeout'), 3000))]) }
console.log(JSON.stringify({ hasBip, prompted, ie, manErr: man.errors, sw, bip: await p.evaluate(() => window.__bip), errs }, null, 1)); await b.close()
