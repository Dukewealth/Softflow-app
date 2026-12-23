import { chromium, webkit, devices } from 'playwright-core'
const [url, tag] = process.argv.slice(2)
const out = []
const engines = [['chromium', () => chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })]]
try { const w = await webkit.launch(); await w.close(); engines.push(['webkit', () => webkit.launch()]) } catch (e) { out.push('no webkit') }
for (const [name, launch] of engines) { const b = await launch()
  for (const w of [360, 390, 430]) {
    const d = devices['iPhone 14 Pro']; const opts = { ...d, viewport: { width: w, height: 800 } }
    if (name === 'chromium') { delete opts.defaultBrowserType }
    const ctx = await b.newContext(opts); await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
    const p = await ctx.newPage(); await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
    const hero = p.locator('[data-shot="hero"]').or(p.locator('main >> nth=0').locator('div.rounded-\\[32px\\]').first())
    const box = await hero.first().boundingBox()
    const log = []
    for (let i = 0; i < 120; i++) { // 12s ≈ 3 rotations
      const info = await p.evaluate(() => { const ps = [...document.querySelectorAll('[aria-live="polite"] p')]; return ps.map(x => { const r = x.getBoundingClientRect(); return [x.textContent.slice(0, 18), Math.round(r.top), Math.round(r.height), getComputedStyle(x).opacity.slice(0, 4)] }) })
      log.push(i + ' ' + JSON.stringify(info))
      if (i % 2 === 0 && i < 60) await p.screenshot({ path: `shots/frames/${tag}-${name}-${w}-${String(i).padStart(3, '0')}.png`, clip: box })
      await p.waitForTimeout(100)
    }
    // tab switch test
    await p.evaluate(() => document.querySelector('nav button[aria-label="Cycle"]')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })))
    await p.waitForTimeout(6000)
    await p.evaluate(() => document.querySelector('nav button[aria-label="Home"]')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })))
    const t = []; let last = ''; const t0 = Date.now()
    for (let i = 0; i < 100; i++) { const s = await p.evaluate(() => [...document.querySelectorAll('[aria-live="polite"] p')].map(x => x.textContent).join('|')); if (s !== last) { t.push([Date.now() - t0, s.slice(0, 30)]); last = s } await p.waitForTimeout(100) }
    out.push(`${name} ${w} heroBox ${JSON.stringify(box)}\n` + log.filter((l, i) => i < 50).join('\n') + '\nafter-revisit changes: ' + JSON.stringify(t))
    await ctx.close()
  }
  await b.close() }
console.log(out.join('\n\n'))
