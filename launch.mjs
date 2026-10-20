import { chromium, devices } from 'playwright-core'
import fs from 'fs'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const U = process.argv[2] || 'http://localhost:4173'
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const errs = [], R = {}, log = (k, v) => { R[k] = v; console.log(k, JSON.stringify(v)) }
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 780 }, acceptDownloads: true, timezoneId: 'America/Los_Angeles' })
await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(p.url() + ' ' + m.text()))
const tab = async n => { await p.locator(`nav button[aria-label="${n}"]`).tap(); await p.waitForTimeout(500) }
const scroll = async () => { for (let y = 0; y < 12; y++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(150) } await p.evaluate(() => scrollTo(0, 0)) }
const tryTap = async (loc, label) => { try { await loc.first().scrollIntoViewIfNeeded({ timeout: 2000 }); await loc.first().tap({ timeout: 2000 }); await p.waitForTimeout(500); return true } catch { console.log('  skip', label); return false } }
const close = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(400); if (await p.getByRole('dialog').count()) { await tryTap(p.getByRole('dialog').getByRole('button', { name: /close|cancel|done|back/i }), 'close') } }
await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
// ---- console sweep
for (const t of ['Home', 'Cycle', 'Care', 'Haven']) { await tab(t); await scroll() }
await tab('Home'); await tryTap(p.getByRole('button', { name: 'Check in' }), 'checkin'); await close()
for (const n of ['Log period', 'Log ovulation']) { await tab('Cycle'); if (await tryTap(p.getByRole('button', { name: n }), n)) await close() }
await tab('Cycle'); const days = p.locator('[data-day]'); if (await days.count()) { await tryTap(days.nth(5), 'calendar day'); await close() }
await tryTap(p.getByRole('button', { name: /Next month|Next/ }), 'cal next'); await tryTap(p.getByRole('button', { name: /^Today$/ }), 'calendar today')
await tab('Care'); const chip = p.getByRole('button', { name: /cramps/i }); await tryTap(chip, 'symptom chip')
if (await tryTap(p.getByRole('button', { name: /Start 15 min|Start/ }), 'player')) { await p.waitForTimeout(1500); await tryTap(p.getByRole('button', { name: /Pause/ }), 'pause') }
if (await tryTap(p.getByRole('button', { name: /Start your check|Continue your check/ }), 'exam guide')) { for (let i = 0; i < 6; i++) await tryTap(p.getByRole('button', { name: 'Next step' }), 'next'); await tryTap(p.getByRole('button', { name: 'Close guide' }), 'close guide') }
await p.goto(U + '/privacy'); await p.waitForTimeout(600); await p.goto(U + '/install'); await p.waitForTimeout(600); await p.goto(U + '/no-such-page'); await p.waitForTimeout(600)
log('404 page', await p.getByText('This page drifted away').count() > 0)
log('console errors (sweep)', errs.slice())
// ---- backup round trip: seed rich data
await p.goto(U + '/'); await p.waitForTimeout(500)
await p.evaluate(() => { const k = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }
  localStorage.setItem('sf-cycle', JSON.stringify({ periods: [{ id: 'p1', start: k(60), end: k(55), flow: 2 }, { id: 'p2', start: k(32), end: k(27), flow: 3 }, { id: 'p3', start: k(4), end: k(1), flow: 3, symptoms: ['Cramps'] }], ovulations: [{ id: 'o1', date: k(46) }, { id: 'o2', date: k(18) }], signs: { [k(18)]: ['mucus'], [k(19)]: ['temp'] } }))
  localStorage.setItem('sf-badges', '["streak3"]'); localStorage.setItem('sf-exam-done', '2026-10-01') })
await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(700)
log('nudge shown (7 logs, never backed up)', await p.getByText('Keep your logs safe').count() > 0)
await p.getByRole('button', { name: 'Back up now' }).tap(); await p.waitForTimeout(900)
log('nudge -> haven backup in view', await p.getByRole('button', { name: 'Back up my data' }).first().isVisible())
const before = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('sf-')).sort().map(k => [k, localStorage.getItem(k)])))
const card = p.locator('#backup'); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await card.screenshot({ path: 'shots/backup-ui.png' })
const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('#backup').getByRole('button', { name: 'Back up my data' }).tap()])
const file = '/tmp/' + dl.suggestedFilename(); await dl.saveAs(file); log('backup filename', dl.suggestedFilename())
const json = JSON.parse(fs.readFileSync(file)); log('backup valid', json.app === 'softflow' && Object.keys(json.data).length)
// delete all
await p.locator('#backup').getByRole('button', { name: 'Delete all my data' }).tap(); await p.waitForTimeout(400)
await p.getByRole('button', { name: 'Yes, delete' }).tap(); await p.waitForURL(U + '/', { timeout: 5000 }); await p.waitForTimeout(1500)
const after = await p.evaluate(() => ({ ls: Object.keys(localStorage).filter(k => k.startsWith('sf-')), ss: sessionStorage.length, sample: !!document.body.innerText.match(/sample|Log your first period|Log period/i) }))
log('after delete (only sf-cycle default rewritten allowed)', after)
const fresh = await p.evaluate(() => JSON.parse(localStorage.getItem('sf-cycle') || '{}')); log('fresh cycle empty', (fresh.periods || []).length + (fresh.ovulations || []).length + Object.keys(fresh.signs || {}).length === 0)
log('nudge hidden on fresh', await p.getByText('Keep your logs safe').count() === 0)
// restore
await p.goto(U + '/profile'); await p.waitForTimeout(600)
const fc = p.waitForEvent('filechooser'); await p.getByRole('button', { name: 'Choose backup file' }).tap(); (await fc).setFiles(file); await p.waitForTimeout(600)
log('preview', await p.locator('#backup').getByText(/periods ·/).textContent())
await p.locator('#backup').screenshot({ path: 'shots/backup-restore-preview.png' })
await p.getByRole('button', { name: 'Replace' }).tap(); await p.waitForURL(U + '/'); await p.waitForTimeout(1500)
const restored = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('sf-') && k !== 'sf-backup-at').sort().map(k => [k, localStorage.getItem(k)])))
delete before['sf-backup-at']; const diffs = Object.keys({ ...before, ...restored }).filter(k => before[k] !== restored[k])
log('round trip identical', diffs.length === 0 ? true : diffs.map(k => [k, before[k], restored[k]]))
// merge test + bad file
await p.goto(U + '/profile'); await p.waitForTimeout(600); fs.writeFileSync('/tmp/bad.json', '{"hello":1}')
const fc2 = p.waitForEvent('filechooser'); await p.getByRole('button', { name: 'Choose backup file' }).tap(); (await fc2).setFiles('/tmp/bad.json'); await p.waitForTimeout(400)
log('bad file rejected', await p.getByRole('alert').textContent())
const fc3 = p.waitForEvent('filechooser'); await p.getByRole('button', { name: 'Choose backup file' }).tap(); (await fc3).setFiles(file); await p.waitForTimeout(400)
await p.getByRole('button', { name: 'Merge' }).tap(); await p.waitForTimeout(3000)
log('merge no duplicates', await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('sf-cycle')); return [c.periods.length, c.ovulations.length] }))
log('console errors (all)', errs)
// ---- offline
const oc = await b.newContext({ ...d, viewport: { width: 390, height: 780 } }); await oc.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); const op = await oc.newPage(); const oerr = []; op.on('pageerror', e => oerr.push(e.message))
await op.goto(U + '/', { waitUntil: 'networkidle' }); await op.evaluate(() => navigator.serviceWorker.ready); await op.reload({ waitUntil: 'networkidle' })
for (const t of ['Cycle', 'Care', 'Haven', 'Home']) { await op.locator(`nav button[aria-label="${t}"]`).tap(); await op.waitForTimeout(400); for (let y = 0; y < 10; y++) { await op.mouse.wheel(0, 700); await op.waitForTimeout(120) } }
await op.goto(U + '/privacy', { waitUntil: 'networkidle' }); await op.goto(U + '/install', { waitUntil: 'networkidle' })
await oc.setOffline(true); const res = {}
for (const path of ['/', '/?tab=rhythm', '/?tab=relief', '/?tab=haven', '/privacy', '/install']) {
  await op.goto(U + path).catch(e => res[path] = 'FAIL ' + e.message.slice(0, 60)); await op.waitForTimeout(900)
  if (!res[path]) res[path] = await op.evaluate(() => { const im = [...document.querySelectorAll('main:not([hidden]) img, img')].filter(i => i.offsetParent); return { text: document.body.innerText.length > 200, imgs: im.length, broken: im.filter(i => i.complete && !i.naturalWidth).length } })
  if (path === '/') await op.screenshot({ path: 'shots/offline-home.png' })
}
log('offline', res); log('offline errors', oerr)
// ---- reduced motion
const rc = await b.newContext({ ...d, viewport: { width: 390, height: 780 }, reducedMotion: 'reduce' }); await rc.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); const rp = await rc.newPage()
await rp.goto(U + '/', { waitUntil: 'networkidle' }); await rp.waitForTimeout(400)
log('reduced motion', await rp.evaluate(() => ({ mq: matchMedia('(prefers-reduced-motion: reduce)').matches, runningCss: document.getAnimations().filter(a => a.playState === 'running' && (a.effect?.getTiming().duration > 50)).length })))
await b.close()
