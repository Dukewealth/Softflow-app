// Cold-load timing on an emulated iPhone over throttled 4G (Chrome + CDP). Usage: node scripts/qa-load.mjs <url> [label]
import { chromium, devices } from 'playwright-core'
const url = process.argv[2] || 'https://softflow-olive.vercel.app/'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const run = async (warm) => {
  const ctx = await b.newContext({ ...devices['iPhone 13'] })
  await ctx.addInitScript(() => { try { localStorage.setItem('sf-onboarded', '1') } catch {} })
  const p = await ctx.newPage(); const c = await ctx.newCDPSession(p)
  await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 })
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  let bytes = 0, reqs = 0; p.on('response', async r => { reqs++; const h = r.headers()['content-length']; if (h) bytes += +h })
  if (warm) { await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(8000); bytes = 0; reqs = 0 }
  const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit' })
  await p.waitForFunction(() => !document.getElementById('boot') && document.querySelector('#root main, #root h1, #root button'), null, { timeout: 60000, polling: 50 })
  const ready = Date.now() - t0
  await p.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {})
  const fcp = await p.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime | 0)
  await ctx.close(); return { fcp, ready, reqs, kB: Math.round(bytes / 1024) }
}
console.log(process.argv[3] || url, 'cold', JSON.stringify(await run(false)), 'repeat', JSON.stringify(await run(true)))
await b.close()
