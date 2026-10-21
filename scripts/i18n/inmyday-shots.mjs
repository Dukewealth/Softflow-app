// Screenshots of the Home "Rituals for today" cards ("Add to my day" / "In my day") at phone, tablet and wide sizes.
// Usage: node scripts/i18n/inmyday-shots.mjs <url> <prefix>
import { chromium } from 'playwright-core'
import { seed } from './seed.mjs'
const [U = 'http://localhost:4174', PRE = 'shots/inmyday/x'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const [w, h] of [[390, 844], [768, 1024], [1024, 1366], [1024, 768], [1366, 1024]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  await c.addInitScript(s => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v)); localStorage.setItem('sf-gate', JSON.stringify({ first: Date.now(), sessions: 0, last: null, shown: 3, dismissed: Date.now() })) }, seed)
  const p = await c.newPage(); await p.goto(U + '/?tab=pulse', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
  const btn = p.getByRole('button', { name: /Add to my day/ }).first(); if (await btn.count()) { await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(600) }
  const t = p.getByText('Rituals for today').first(); await t.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -20)); await p.waitForTimeout(900)
  const info = await p.evaluate(() => [...document.querySelectorAll('button[aria-pressed]')].filter(e => /my day/i.test(e.textContent)).slice(0, 3).map(e => { const r = e.getBoundingClientRect(), card = e.closest('[class*=rounded-\\[28px\\]]').getBoundingClientRect(); return `${e.textContent.trim()} btn=${Math.round(r.width)}x${Math.round(r.height)} left+${Math.round(r.left - card.left)} bottomGap=${Math.round(card.bottom - r.bottom)} card=${Math.round(card.width)}x${Math.round(card.height)}` }))
  console.log(w + 'x' + h, info.join(' | '))
  await p.screenshot({ path: `${PRE}-${w}x${h}.png` }); await c.close() }
await b.close()
