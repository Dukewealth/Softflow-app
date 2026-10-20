import { chromium } from 'playwright-core'
const U = 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' })
await ctx.addInitScript(() => { if (localStorage.getItem('sf-seeded')) return; sessionStorage.setItem('sf-intro', '1'); localStorage.setItem('sf-onboarded', '1'); localStorage.setItem('sf-install-dismissed', '1'); localStorage.setItem('sf-install-card', '0'); localStorage.setItem('sf-seeded', '1')
  localStorage.setItem('sf-cycle', JSON.stringify({ periods: [{ id: 'a', start: '2026-08-14', end: '2026-08-18' }, { id: 'b', start: '2026-09-11', end: '2026-09-15' }, { id: 'c', start: '2026-10-09', end: '2026-10-13' }], ovulations: [], signs: {} }))
  localStorage.setItem('sf-profile', JSON.stringify({ name: 'Cheensum', cycleLen: 28, periodLen: 5 })); localStorage.setItem('sf-period-reminder', '1'); localStorage.setItem('sf-reminder', '1'); localStorage.setItem('sf-ov-reminder', '1') })
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message))
const settle = async () => { await p.waitForLoadState('networkidle').catch(() => {}); await p.waitForFunction(() => [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0 }).every(i => i.complete), null, { timeout: 15000 }).catch(() => errs.push('imgs')); await p.waitForTimeout(1200) }
const shot = async n => { await settle(); await p.screenshot({ path: `store/screenshots/raw/${n}.png` }) }
const tab = async t => { await p.goto(U + '/?tab=' + t); await settle() }
const to = async txt => { await p.getByText(txt).first().evaluate(e => e.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -70)) }
await tab('pulse'); await shot('1-home')
await tab('rhythm'); await shot('2-cycle')
await tab('relief'); for (let y = 0; y < 8; y++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(100) } for (let i = 0; i < 20 && !(await p.getByText('Your period, explained').count()); i++) { await p.mouse.wheel(0, 600); await p.waitForTimeout(150) } await to('Your period, explained'); await shot('3-learn')
await tab('relief'); await p.evaluate(() => scrollTo(0, 0)); await shot('4-relief')
await tab('haven'); await shot('5-haven')
await tab('profile'); await shot('6-profile')
console.log('errs', errs); await b.close()
