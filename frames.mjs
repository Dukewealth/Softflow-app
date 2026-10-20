import { chromium } from 'playwright-core'
import fs from 'fs'; import { execSync } from 'child_process'
const [,, mode, url, out, userDir] = process.argv // mode: cold | standalone | returning | sw1 | sw2
const opts = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, recordVideo: { dir: '/tmp/vid-' + out, size: { width: 390, height: 844 } } }
const b = userDir ? null : await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = userDir ? await chromium.launchPersistentContext(userDir, { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], ...opts }) : await b.newContext(opts)
await ctx.addInitScript(() => { localStorage.setItem('sf-onboarded', '1'); localStorage.setItem('sf-install-dismissed', '1')
  window.__t0 = performance.now(); window.__log = []
  new MutationObserver(() => { const s = (document.getElementById('boot') ? 'B' : '') + (document.querySelector('[aria-label="Welcome to Softflow"]') ? 'I' : '') + (document.querySelector('nav') ? 'N' : ''); if (window.__log.at(-1)?.[1] !== s) window.__log.push([Math.round(performance.now()), s]) }).observe(document, { childList: true, subtree: true }) })
if (mode === 'standalone') await ctx.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q); Object.defineProperty(navigator, 'standalone', { get: () => true }) })
if (mode === 'returning') await ctx.addInitScript(() => sessionStorage.setItem('sf-intro', '1'))
const p = ctx.pages()[0] || await ctx.newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
const t = Date.now(); await p.goto(url, { waitUntil: 'commit' }); await p.waitForTimeout(3500)
const log = await p.evaluate(() => window.__log).catch(() => 'reloaded')
const ctl = await p.evaluate(() => !!navigator.serviceWorker?.controller).catch(() => null)
const sa = await p.evaluate(() => matchMedia('(display-mode: standalone)').matches)
const v = p.video(); await ctx.close(); b && await b.close()
const path = await v.path(); fs.mkdirSync('/tmp/fr-' + out, { recursive: true }); execSync(`rm -f /tmp/fr-${out}/*; ffmpeg -loglevel error -i ${path} -vf fps=25 /tmp/fr-${out}/f%03d.png`)
console.log(JSON.stringify({ mode, out, log, ctl, standalone: sa, errs, frames: fs.readdirSync('/tmp/fr-' + out).length }))
