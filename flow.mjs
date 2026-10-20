import { chromium, devices } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errs = [], log = (...a) => console.log(...a)
const keyOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return keyOf(d) }
const shots = process.argv[2] === 'shots'
for (const w of shots ? [390] : [360, 390, 430]) {
  const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
  const ctx = await b.newContext({ ...d, viewport: { width: w, height: w === 360 ? 640 : 780 }, timezoneId: 'America/Los_Angeles' })
  await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(w + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(w + ' ' + m.text()))
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('sf-cycle') || '{}'))
  const dlg = () => p.getByRole('dialog')
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' }); await p.waitForTimeout(700)
  await p.locator('nav button[aria-label="Cycle"]').tap(); await p.waitForTimeout(500); await p.locator('nav button[aria-label="Home"]').tap(); await p.waitForTimeout(500)
  // 1 create period with range via taps
  await p.getByRole('button', { name: 'Log period' }).first().tap(); await p.waitForTimeout(600)
  await dlg().locator(`[data-day="${ago(4)}"]`).tap(); await dlg().locator(`[data-day="${ago(1)}"]`).tap()
  // future → hint
  const fut = new Date(); fut.setDate(fut.getDate() + 2); const fk = keyOf(fut)
  if (await dlg().locator(`[data-day="${fk}"]`).count()) { await dlg().locator(`[data-day="${fk}"]`).tap(); await p.waitForTimeout(250); log(w, 'future hint:', await dlg().getByRole('status').count() > 0) }
  await dlg().getByRole('button', { name: /^Heavy$/ }).tap(); await dlg().getByRole('button', { name: 'Cramps', exact: true }).tap()
  if (shots) { await dlg().evaluate(d => d.querySelector('.overflow-y-auto').scrollTop = 0); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/sheet-log-period.png' }) }
  const sb = await dlg().getByRole('button', { name: 'Save period' }).boundingBox()
  log(w, 'save hit:', await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.textContent, [sb.x + sb.width / 2, sb.y + sb.height / 2]), 'bottom<=vh', sb.y + sb.height <= await p.evaluate(() => innerHeight))
  await p.touchscreen.tap(sb.x + 40, sb.y + 20); await p.waitForTimeout(40); await p.touchscreen.tap(sb.x + 40, sb.y + 20); await p.waitForTimeout(500)
  const tb = await p.getByRole('status').filter({ hasText: 'Logged' }).boundingBox().catch(() => null)
  log(w, 'toast visible & on top:', !!tb && await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[role=status]'), [tb.x + tb.width / 2, tb.y + tb.height / 2]))
  if (shots) await p.screenshot({ path: 'shots/save-toast.png' })
  let s = await S(); log(w, 'periods', s.periods.length, s.periods[0]?.start === ago(4), s.periods[0]?.end === ago(1), s.periods[0]?.flow, 'dialogs', await dlg().count())
  log(w, 'home pill', await p.locator('text=/Day \\d+ ·/').first().textContent(), 'expected Day', 5)
  // 2 cycle: calendar + arrows + today
  await p.locator('nav button[aria-label="Cycle"]').tap(); await p.waitForTimeout(700)
  const cal = p.locator('[data-shot="calendar"]'); await cal.scrollIntoViewIfNeeded()
  const month0 = await cal.locator('[aria-live]').textContent()
  await cal.getByRole('button', { name: 'Previous month' }).tap(); await p.waitForTimeout(350); const m1 = await cal.locator('[aria-live]').textContent()
  await cal.getByRole('button', { name: 'Today' }).tap(); await p.waitForTimeout(350); const m2 = await cal.locator('[aria-live]').textContent()
  await cal.getByRole('button', { name: 'Next month' }).tap(); await p.waitForTimeout(350); const m3 = await cal.locator('[aria-live]').textContent()
  await cal.getByRole('button', { name: 'Previous month' }).tap(); await p.waitForTimeout(350)
  log(w, 'months', month0, '→', m1, '→today', m2, '→next', m3)
  log(w, 'cycle wheel day', await p.locator('[role=slider]').getAttribute('aria-valuenow'))
  // 3 day detail → log ovulation here
  await cal.locator(`[data-day="${ago(0)}"]`).tap(); await p.waitForTimeout(400)
  if (shots) { await p.addStyleTag({ content: 'nav{display:none!important}' }); await cal.screenshot({ path: 'shots/calendar-day-detail.png' }); await p.addStyleTag({ content: 'nav{display:flex!important}' }) }
  await cal.getByRole('button', { name: /Log ovulation here/ }).tap(); await p.waitForTimeout(600)
  await dlg().getByRole('button', { name: /Egg-white/ }).tap(); await dlg().getByRole('button', { name: /Temp rise/ }).tap(); await dlg().getByLabel('Temperature in °C').tap(); await p.keyboard.type('36,8')
  if (shots) { await dlg().evaluate(d => d.querySelector('.overflow-y-auto').scrollTop = 150); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/sheet-log-ovulation.png' }) }
  await dlg().getByRole('button', { name: /Save ovulation/ }).tap(); await p.waitForTimeout(600)
  s = await S(); log(w, 'ovulations', s.ovulations.length, s.ovulations[0]?.date === ago(0), s.ovulations[0]?.temp, 'signs today', JSON.stringify(s.signs[ago(0)]))
  // 4 edit period from detail, toggle ended off/on
  await cal.locator(`[data-day="${ago(3)}"]`).tap(); await p.waitForTimeout(400)
  await cal.getByRole('button', { name: /Edit period/ }).tap(); await p.waitForTimeout(600)
  log(w, 'edit title', await dlg().locator('h3').textContent())
  await dlg().getByRole('button', { name: /^Light$/ }).tap()
  await dlg().getByRole('switch').tap(); await dlg().getByRole('switch').tap()
  await dlg().getByRole('button', { name: 'Save changes' }).tap(); await p.waitForTimeout(600)
  s = await S(); log(w, 'after edit periods', s.periods.length, s.periods[0].flow, 'end', s.periods[0].end)
  // 5 logs list delete ovulation
  for (let y = 0; y < 8000; y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60) }
  await p.getByRole('button', { name: /Your logs/ }).tap(); await p.waitForTimeout(500)
  const row = p.locator('[data-shot="logs"] > div').filter({ hasText: 'Ovulation' })
  await row.getByRole('button', { name: 'Delete' }).tap(); await row.getByRole('button', { name: 'Delete?' }).tap(); await p.waitForTimeout(300)
  s = await S(); log(w, 'after delete ovulations', s.ovulations.length)
  if (shots) { await p.evaluate(() => scrollTo(0, 0)); const c2 = p.locator('[data-shot="calendar"]'); await c2.locator(`[data-day="${ago(0)}"]`).tap(); await c2.locator(`[data-day="${ago(0)}"]`).tap(); await c2.scrollIntoViewIfNeeded(); await p.addStyleTag({ content: 'nav{display:none!important}' }); await c2.screenshot({ path: 'shots/cycle-calendar.png' }) }
  await ctx.close()
}
log('errors', errs); await b.close()
