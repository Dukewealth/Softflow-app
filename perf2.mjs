import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true })
await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p)
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
const seq = [['Cycle', 'Your cycle, Cheensum'], ['Care', 'Your Relief Protocol'], ['Haven', 'Your Haven'], ['Home', 'Rituals for today']]
const times = []
for (let round = 0; round < 2; round++) for (const [tab, marker] of seq) {
  const t = await p.evaluate(([tab, marker]) => new Promise(res => {
    const btn = document.querySelector(`nav button[aria-label="${tab}"]`); const t0 = performance.now()
    btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); btn.click()
    const vis = el => { let o = 1, e = el; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; e = e.parentElement } return o }
    const find = () => document.evaluate(`//*[self::h1 or self::h2 or self::p][contains(., "${marker}")]`, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null)
    const tick = () => { const s = find(); let ok = false; for (let i = 0; i < s.snapshotLength; i++) if (vis(s.snapshotItem(i)) > .95) ok = true
      if (!window.__ex && s.snapshotLength) window.__ex = performance.now() - t0; if (ok) { res(Math.round(window.__ex) * 10000 + performance.now() - t0); window.__ex = 0 } else requestAnimationFrame(tick) }
    tick() }), [tab, marker])
  times.push([round ? 'revisit' : 'first', tab, Math.round(t)]); await p.waitForTimeout(800)
}
console.table(times)
const avg = k => Math.round(times.filter(t => t[0] === k).reduce((a, t) => a + t[2], 0) / 4)
console.log('avg first', avg('first'), 'avg revisit', avg('revisit'))
await b.close()
