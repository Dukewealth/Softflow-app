import { chromium } from 'playwright-core'
import fs from 'fs'
const R = 'store/screenshots/raw/', O = 'store/screenshots/'
const SHOTS = [
  ['1-home', 'Hi Cheensum,', 'your cycle, gently'],
  ['2-cycle', 'Know your day', 'phase, fertile window, next period'],
  ['3-learn', 'Your period,', 'explained kindly'],
  ['4-relief', 'Relief for', 'cramps, bloating & more'],
  ['5-haven', 'A calm haven', 'breathe, rest, refocus'],
  ['6-profile', 'Private by design', 'everything stays on your phone'],
]
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64')
const font = `<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=block" rel="stylesheet">`
const blobs = `<div class="bl" style="background:#E9E3F7;left:-18%;top:-6%;width:70%;height:34%"></div><div class="bl" style="background:#FBE4EE;right:-20%;top:28%;width:62%;height:28%"></div><div class="bl" style="background:#E2F5EA;left:-10%;bottom:-6%;width:80%;height:30%"></div>`
const css = `*{margin:0;box-sizing:border-box}body{width:100vw;height:100vh;overflow:hidden;background:#F5F3F8;font-family:'Plus Jakarta Sans',sans-serif;position:relative}
.bl{position:absolute;border-radius:50%;filter:blur(60px);opacity:.95}
.dev{background:rgba(255,255,255,.68);border:1px solid rgba(255,255,255,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 30px 60px -12px #C9BCF5,0 10px 20px -8px #DDD6FE;padding:9px}
.dev img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}`
const phone = (W, H, raw, h1, h2) => `<html><head>${font}<style>${css}
.wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:${H * .065}px}
h1{font-size:${W * .085}px;font-weight:800;color:#2A2438;letter-spacing:-.02em;line-height:1.08;text-align:center}
h2{font-size:${W * .085}px;font-weight:800;color:#6633D1;letter-spacing:-.02em;line-height:1.08;text-align:center}
.dev{margin-top:${H * .04}px;width:${W * .8}px;height:${W * .8 * 932 / 430 + 18}px;border-radius:${W * .095}px}
.dev img{border-radius:${W * .08}px}</style></head><body>${blobs}<div class="wrap"><h1>${h1}</h1><h2>${h2}</h2><div class="dev"><img src="${b64(R + raw + '.png')}"></div></div></body></html>`
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const SETS = [['ios-6.9', 440, 956, 3], ['ios-6.5', 428, 926, 3], ['android-phone', 360, 640, 3]]
for (const [dir, W, H, s] of SETS) {
  fs.mkdirSync(O + dir, { recursive: true }); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: s })
  for (const [raw, a, c] of SHOTS) { await p.setContent(phone(W, H, raw, a, c), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${O}${dir}/${raw}.png` }) }
  await p.close()
}
// Feature graphic 1024x500
const p = await b.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })
await p.setContent(`<html><head>${font}<style>${css}
.l{position:absolute;left:64px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;width:520px}
.ic{width:88px;height:88px;border-radius:26px;margin-bottom:22px;box-shadow:0 10px 24px -6px #C9BCF5}
h1{font-size:64px;font-weight:800;color:#2A2438;letter-spacing:-.03em;line-height:1}
p{font-size:26px;font-weight:700;color:#6633D1;margin-top:14px;line-height:1.25}
small{display:block;font-size:17px;font-weight:500;color:#5B5669;margin-top:12px}
.dev{position:absolute;width:220px;height:${220 * 932 / 430 + 18}px;border-radius:32px;padding:7px}.dev img{border-radius:26px}
</style></head><body>${blobs}<div class="l"><img class="ic" src="${b64('resources/icon.png')}"><h1>Softflow</h1><p>Your cycle, gently.</p><small>Period & cycle tracker · relief · calm · private</small></div>
<div class="dev" style="left:600px;top:70px;transform:rotate(-6deg)"><img src="${b64(R + '2-cycle.png')}"></div>
<div class="dev" style="left:790px;top:40px;transform:rotate(5deg)"><img src="${b64(R + '1-home.png')}"></div></body></html>`, { waitUntil: 'networkidle' })
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + 'feature-graphic-1024x500.png' })
// Play icon 512
const q = await b.newPage({ viewport: { width: 512, height: 512 } }); await q.setContent(`<body style="margin:0"><img src="${b64('resources/icon.png')}" style="width:512px;height:512px;display:block">`); await q.screenshot({ path: O + 'play-icon-512.png' })
await b.close()
