import { chromium, devices } from 'playwright-core'
import fs from 'fs'
const U = 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 844 }, acceptDownloads: true, timezoneId: 'America/Los_Angeles' })
await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem('sf-install-dismissed', '1')
  const k = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }
  localStorage.setItem('sf-cycle', JSON.stringify({ periods: [{ id: 'p1', start: k(60), end: k(55), flow: 2, symptoms: [] }, { id: 'p2', start: k(31), end: k(27), flow: 3, symptoms: [] }, { id: 'p3', start: k(3), end: k(1), flow: 3, symptoms: ['Cramps'] }], ovulations: [{ id: 'o1', date: k(17), signs: ['mucus'], temp: '' }], signs: { [k(17)]: ['mucus'], [k(18)]: ['temp'] } }))
  localStorage.setItem('sf-badges', '["streak3"]') } })
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
const R = (k, v) => console.log(k, JSON.stringify(v))
await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(600)
await p.getByRole('button', { name: 'Open your profile' }).tap(); await p.waitForTimeout(700)
R('avatar -> /profile', [new URL(p.url()).pathname, await p.getByRole('heading', { name: 'Your profile' }).isVisible(), await p.title()])
await p.screenshot({ path: 'shots/profile-390.png' }); await p.screenshot({ path: 'shots/profile-390-full.png', fullPage: true })
// name
await p.getByRole('button', { name: /Edit your name/ }).tap(); await p.getByRole('textbox', { name: 'Your name' }).fill('Ama'); await p.getByRole('button', { name: 'Save name' }).tap(); await p.waitForTimeout(300)
R('name stored', await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile')).name))
// stepper
await p.getByRole('button', { name: 'Longer cycle length' }).tap(); await p.getByRole('button', { name: 'Shorter period length' }).tap()
R('prefs', await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile'))))
// toggles
await ctx.grantPermissions(['notifications'], { origin: U })
await p.getByRole('button', { name: /Breast check reminder/ }).tap(); await p.getByRole('button', { name: /Period coming reminder/ }).tap(); await p.waitForTimeout(300)
R('toggles', await p.evaluate(() => [localStorage.getItem('sf-reminder'), localStorage.getItem('sf-period-reminder')]))
// back
await p.getByRole('button', { name: 'Back', exact: true }).tap(); await p.waitForTimeout(600)
R('back -> home', [new URL(p.url()).pathname, await p.getByText('So glad you’re here, Ama').isVisible()])
await p.locator('nav button[aria-label="Care"]').tap(); await p.waitForTimeout(500)
R('greeting Care', await p.getByText('Care for you, Ama').count())
await p.getByText('Post-period reminder').scrollIntoViewIfNeeded(); R('exam toggle synced', await p.locator('button[aria-pressed="true"]', { hasText: 'On' }).count() > 0)
await p.locator('nav button[aria-label="Cycle"]').tap(); await p.waitForTimeout(400); R('greeting Cycle', await p.getByText('Your cycle, Ama').count())
await p.locator('nav button[aria-label="Haven"]').tap(); await p.waitForTimeout(400)
R('haven has no data cards', [await p.getByRole('button', { name: 'Back up my data' }).count(), await p.getByText('Your profile & data').count()])
await p.getByText('Your profile & data').tap(); await p.waitForTimeout(600); R('haven -> profile', new URL(p.url()).pathname)
await p.goBack(); await p.waitForTimeout(500); R('system back -> /', new URL(p.url()).pathname)
// direct load back fallback
await p.goto(U + '/profile'); await p.waitForTimeout(600); await p.getByRole('button', { name: 'Back', exact: true }).tap(); await p.waitForTimeout(500); R('direct /profile back -> /', new URL(p.url()).pathname)
await p.goto(U + '/profile'); await p.waitForTimeout(600)
await p.getByText('Edit in Cycle').tap(); await p.waitForTimeout(500); R('edit in cycle', [new URL(p.url()).pathname, await p.getByText('Your cycle, Ama').isVisible()])
// backup/delete/restore from profile
await p.goto(U + '/profile'); await p.waitForTimeout(600)
const before = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('sf-') && k !== 'sf-backup-at').sort().map(k => [k, localStorage.getItem(k)])))
const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('#backup').getByRole('button', { name: 'Back up my data' }).tap()]); const f = '/tmp/pb.json'; await dl.saveAs(f)
R('backup has profile', Object.keys(JSON.parse(fs.readFileSync(f)).data))
await p.getByRole('button', { name: 'Delete all my data' }).tap(); await p.getByRole('button', { name: 'Yes, delete' }).tap(); await p.waitForTimeout(2500)
R('after delete', await p.evaluate(() => ({ path: location.pathname, keys: Object.keys(localStorage).filter(k => k.startsWith('sf-')), name: document.body.innerText.includes('So glad you’re here, Cheensum') })))
await p.goto(U + '/profile'); await p.waitForTimeout(600); R('fresh profile', await p.evaluate(() => JSON.parse(localStorage.getItem('sf-profile'))))
const fc = p.waitForEvent('filechooser'); await p.getByRole('button', { name: 'Choose backup file' }).tap(); (await fc).setFiles(f); await p.waitForTimeout(500)
await p.getByRole('button', { name: 'Replace' }).tap(); await p.waitForTimeout(2500)
const after = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('sf-') && k !== 'sf-backup-at').sort().map(k => [k, localStorage.getItem(k)])))
const diff = Object.keys({ ...before, ...after }).filter(k => before[k] !== after[k]); R('round trip identical', diff.length ? diff.map(k => [k, before[k], after[k]]) : true)
R('name restored', await p.getByText('So glad you’re here, Ama').count())
R('errors', errs); await b.close()
