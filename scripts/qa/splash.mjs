import { chromium } from 'playwright-core'
import fs from 'fs'
const html = fs.readFileSync('dist/index.html', 'utf8').replace(/<script[\s\S]*?<\/script>/g, '')
const D = [[430,932,3],[393,852,3],[390,844,3],[428,926,3],[375,812,3],[414,896,3],[414,896,2],[375,667,2],[402,874,3],[440,956,3]]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const links = []
for (const [w, h, r] of D) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: r })
  await p.setContent(html.replace('<head>', '<head><base href="http://localhost:4173/">'), { waitUntil: 'load' })
  const f = `splash-v2-${w * r}x${h * r}.png`; await p.screenshot({ path: 'public/' + f }); await p.close()
  links.push(`<link rel="apple-touch-startup-image" href="/${f}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)"/>`)
}
links.push(`<link rel="apple-touch-startup-image" href="/splash-v2-1290x2796.png"/>`)
fs.writeFileSync('/tmp/splashlinks.txt', links.join(''))
await b.close()
