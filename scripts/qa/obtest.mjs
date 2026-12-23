import { chromium } from 'playwright-core'
const U = 'http://localhost:4173', S = 'shots/'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = []
async function run(tag, photo) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(tag + ' ' + m.text()))
  await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(500)
  if (tag === 'a') await p.screenshot({ path: S + 'ob-0-intro.png' })
  await p.getByRole('dialog', { name: 'Welcome to Softflow setup' }).waitFor({ timeout: 15000 }); await p.waitForTimeout(1200)
  const body = await p.evaluate(() => document.body.innerText); if (/Cheensum/.test(body)) errs.push(tag + ' preset name visible')
  if (tag === 'a') await p.screenshot({ path: S + 'ob-1-welcome.png' })
  await p.getByRole('button', { name: 'Let’s begin' }).tap(); await p.waitForTimeout(900)
  const cont = p.getByRole('button', { name: 'Continue' }); errs.push(tag + ' continue disabled when empty: ' + await cont.isDisabled())
  if (tag === 'a') await p.screenshot({ path: S + 'ob-2-name-empty.png' })
  await p.getByPlaceholder('Your name').fill(tag === 'a' ? 'Amara' : 'Zoë'); await p.getByPlaceholder('Your name').blur(); await p.waitForTimeout(500)
  if (photo) { await p.locator('input[type=file]:not([capture])').first().setInputFiles('/tmp/face.jpg'); await p.waitForTimeout(900) }
  await p.screenshot({ path: S + `ob-3-name-${photo ? 'photo' : 'initial'}.png` })
  await cont.tap(); await p.waitForTimeout(900); await p.getByRole('button', { name: 'Not sure' }).tap(); await p.getByRole('button', { name: 'Continue' }).tap(); await p.waitForTimeout(900)
  await p.getByRole('button', { name: 'Finish' }).tap(); await p.waitForTimeout(1200); if (tag === 'a') await p.screenshot({ path: S + 'ob-4-done.png' })
  await p.getByRole('button', { name: 'Take me home' }).tap(); await p.waitForTimeout(1800); await p.screenshot({ path: S + `ob-5-home-${tag}.png` })
  await p.locator('nav button[aria-label="Me, your profile"]').tap(); await p.waitForTimeout(1200); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: S + `ob-6-profile-${tag}.png` })
  const t = await p.evaluate(() => document.body.innerText); if (/Cheensum/.test(t)) errs.push(tag + ' preset name on profile')
  // photo persists after reload
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500); errs.push(tag + ' nav avatar is img after reload: ' + await p.locator('nav button[aria-label="Me, your profile"] img').count())
  await ctx.close()
}
await run('a', true); await run('b', false)
console.log(errs.join('\n')); await b.close()
