import { chromium, devices } from 'playwright-core'
const U = 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1"); localStorage.setItem('sf-install-dismissed', '1') })
const p = await ctx.newPage(); const errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()))
const at = async (loc, path) => { await loc.evaluate(e => e.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(800); await p.screenshot({ path }) }
await p.goto(U + '/?tab=relief', { waitUntil: 'networkidle' }); await p.waitForTimeout(500)
for (let y = 0; y < 12; y++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(120) }
const hd = p.getByText('Your period, explained')
await at(hd, 'shots/care-period-1-lesson.png')
await p.getByRole('button', { name: 'Next lesson' }).tap(); await p.waitForTimeout(700); await at(hd, 'shots/care-period-2-normal.png')
const card = p.locator('[data-shot="period"]'); const bb = await card.boundingBox()
await p.mouse.move(bb.x + bb.width - 30, bb.y + 120); await p.mouse.down(); await p.mouse.move(bb.x + 30, bb.y + 120, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(700); await at(hd, 'shots/care-period-3-swiped.png')
await p.getByRole('group', { name: 'Period lessons' }).getByRole('button').last().tap(); await p.waitForTimeout(700); await at(hd, 'shots/care-period-4-warning.png')
const mh = p.getByText('Myth or fact?'); await p.getByRole('button', { name: /^Myth/i }).first().tap(); await p.waitForTimeout(900); await at(mh, 'shots/care-period-5-mythfact.png')
await p.getByRole('button', { name: /See all signs/ }).tap(); await p.waitForTimeout(900); await p.screenshot({ path: 'shots/care-period-6-doctorlink.png' })
await p.locator('nav button[aria-label="Haven"]').tap(); await p.waitForTimeout(800); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300)
await p.getByRole('button', { name: /Anxious/ }).tap(); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/haven-1-mood.png' })
await p.getByRole('button', { name: 'Start breathing' }).tap(); await p.waitForTimeout(2500); await at(p.getByText('Breathe with me'), 'shots/haven-2-breathe.png')
await p.getByRole('button', { name: 'Stop' }).tap()
await at(p.getByText('Soundscapes'), 'shots/haven-3-sound.png')
for (let y = 0; y < 14; y++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(120) }
await p.getByLabel('New affirmation').fill('I am soft and strong.'); await p.getByRole('button', { name: 'Save affirmation' }).tap(); await p.getByRole('button', { name: 'I said it to myself' }).tap(); await p.waitForTimeout(500)
await at(p.getByText('Today’s affirmation'), 'shots/haven-4-affirm.png')
for (const [t] of [['Finish the report'], ['Tidy my desk']]) { await p.getByLabel('New task').fill(t); await p.getByRole('button', { name: 'Add task' }).tap() }
await p.getByRole('button', { name: /^Done: Tidy/ }).tap(); await p.getByRole('button', { name: '15m' }).tap(); await p.getByRole('button', { name: /^Start$/ }).tap(); await p.waitForTimeout(2200)
await at(p.getByText('Plan with your energy'), 'shots/haven-5-plan.png')
await at(p.getByText('Focus timer'), 'shots/haven-6-focus.png')
await p.waitForFunction(() => [...document.querySelectorAll('img[alt^="Cover of"]')].slice(0,3).every(i => i.complete && i.naturalWidth > 1), null, { timeout: 15000 }).catch(() => errs.push('covers not loaded'))
await at(p.getByText('Books that help you'), 'shots/haven-7-books.png')
await p.getByRole('button', { name: /Water/ }).tap(); await p.getByRole('button', { name: /Gratitude/ }).tap(); await p.waitForTimeout(400)
await at(p.getByText('Small habits, big you'), 'shots/haven-8-habits.png')
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/haven-full.png', fullPage: true })
const ls = await p.evaluate(() => ['sf-mood','sf-affirm','sf-plan','sf-habits','sf-focus'].map(k => k + '=' + (localStorage.getItem(k)||'').slice(0,80)))
const small = await p.evaluate(() => [...document.querySelectorAll('main button, main a')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 36 || r.width < 36) && e.offsetParent }).map(e => (e.getAttribute('aria-label')||e.textContent).slice(0,30)))
console.log(ls, '\nsmall', small, '\nerrors', errs, 'bad', bad); await b.close()
