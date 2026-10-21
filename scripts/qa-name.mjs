// QA: type into the onboarding name field like a person would. Usage: node scripts/qa-name.mjs <url> <tag>
import { chromium } from 'playwright-core'
const [url = 'https://softflow-olive.vercel.app/', tag = 'prod'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const out = []
for (const [w, h] of [[390, 844], [360, 740], [800, 1280]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: true, locale: 'en-US' })
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  await p.getByRole('button', { name: /begin/i }).click(); await p.waitForTimeout(700)
  const inp = p.locator('input[placeholder="Your name"]')
  const box0 = await inp.boundingBox(); await inp.tap(); await p.waitForTimeout(500)
  // emulate on-screen keyboard: shrink viewport height
  await p.setViewportSize({ width: w, height: Math.round(h * 0.55) }); await p.waitForTimeout(600)
  const box1 = await inp.boundingBox(); const focused1 = await inp.evaluate(e => e === document.activeElement)
  if (w === 390) await p.screenshot({ path: `shots/name/${tag}-kb-empty.png` })
  const r = {}
  const val = () => inp.inputValue()
  await inp.pressSequentially('amara', { delay: 120 }); r.slow = await val()
  await inp.fill(''); await inp.pressSequentially('Amara Grace', { delay: 5 }); r.fast = await val()
  await inp.press('Backspace'); await inp.press('Backspace'); r.back = await val()
  await inp.fill(''); await inp.pressSequentially('Renée Muñoz 💜', { delay: 40 }); r.accents = await val()
  await inp.fill(''); await inp.pressSequentially('  Ama  ', { delay: 40 }); r.spaces = JSON.stringify(await val())
  await inp.fill(''); await inp.evaluate(e => e.focus()); await p.keyboard.insertText('Pasted Name'); r.paste = await val()
  await inp.fill(''); await inp.pressSequentially('Maximiliana Alexandrina Wolfeschlegel', { delay: 5 }); r.long = await val()
  // IME composition: Enter during composition must not advance
  await inp.fill('Yu'); const cdp = await c.newCDPSession(p)
  await cdp.send('Input.imeSetComposition', { text: 'き', selectionStart: 1, selectionEnd: 1 })
  await inp.evaluate(e => e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true })))
  await p.waitForTimeout(600); r.imeStillOnStep = await inp.count() > 0
  await cdp.send('Input.insertText', { text: 'き' }).catch(() => {}); r.ime = await inp.count() ? await val() : '(left step)'
  const attrs = await inp.count() ? await inp.evaluate(e => ['autocomplete', 'autocapitalize', 'autocorrect', 'spellcheck', 'enterkeyhint', 'inputmode', 'name', 'id'].map(a => `${a}=${e.getAttribute(a)}`).join(' ')) : ''
  if (await inp.count()) { await inp.fill(''); await inp.pressSequentially('Amara', { delay: 60 }) ; if (w === 390) await p.screenshot({ path: `shots/name/${tag}-kb-typed.png` }); await inp.press('Enter') }
  await p.waitForTimeout(800); r.enterAdvanced = await p.getByText(/last period start/i).count() > 0
  out.push({ size: `${w}x${h}`, jump: `${Math.round(box0.y)}→${Math.round(box1.y)} (viewport h ${Math.round(h * .55)}), visible=${box1.y + box1.height < h * .55}, focused=${focused1}`, ...r, attrs, errs })
  await c.close()
}
console.log(JSON.stringify(out, null, 1)); await b.close()
