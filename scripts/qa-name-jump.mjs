// QA: does the name field move while typing with the on-screen keyboard open? Usage: node scripts/qa-name-jump.mjs <url> <tag>
import { chromium } from 'playwright-core'
const [url = 'https://softflow-olive.vercel.app/', tag = 'prod'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const [w, h, kh] of [[390, 844, 500], [360, 740, 420], [768, 1024, 700]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: true })
  const p = await c.newPage(); await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
  await p.getByRole('button', { name: /begin/i }).click(); await p.waitForTimeout(800)
  const inp = p.locator('input[placeholder="Your name"]'); const y = async () => Math.round((await inp.boundingBox()).y)
  const ys = [await y()]; await inp.tap(); await p.waitForTimeout(400); ys.push(await y())
  await p.setViewportSize({ width: w, height: kh }); await p.waitForTimeout(500); ys.push(await y())
  if (w === 390) await p.screenshot({ path: `shots/name/${tag}-1-keyboard-open.png` })
  for (const ch of 'Am') { await p.keyboard.type(ch); await p.waitForTimeout(90); ys.push(await y()) }
  await p.waitForTimeout(600); ys.push(await y())
  if (w === 390) await p.screenshot({ path: `shots/name/${tag}-2-after-first-letters.png` })
  const btn = await p.getByRole('button', { name: /^Continue$/ }).boundingBox()
  console.log(`${w}x${h} kb→${kh}: input y ${ys.join(' → ')} | Continue bottom ${Math.round(btn.y + btn.height)} of ${kh}`)
  await c.close()
}
await b.close()
