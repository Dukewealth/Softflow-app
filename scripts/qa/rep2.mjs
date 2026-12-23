import { chromium, devices } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const ctx = await b.newContext({ ...d, viewport: { width: 390, height: 664 }, timezoneId: 'America/Los_Angeles' })
const p = await ctx.newPage()
await p.goto('http://localhost:4173/?tab=rhythm', { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('sf-cycle') || '{}'))
// double tap save
await p.getByRole('button', { name: 'Log period' }).first().tap(); await p.waitForTimeout(600)
const bb = await p.getByRole('button', { name: 'Save period' }).boundingBox()
await p.touchscreen.tap(bb.x + 50, bb.y + 20); await p.waitForTimeout(60); await p.touchscreen.tap(bb.x + 50, bb.y + 20); await p.waitForTimeout(800)
console.log('double tap periods:', (await S()).periods.length)
// same start again
await p.getByRole('button', { name: 'Log period' }).first().tap(); await p.waitForTimeout(600); await p.getByRole('button', { name: 'Save period' }).tap(); await p.waitForTimeout(700)
console.log('same-day again periods:', (await S()).periods.length)
// ovulation focus temp: is save visible above keyboard? (simulate small viewport)
await p.getByRole('button', { name: 'Log ovulation' }).first().tap(); await p.waitForTimeout(600)
await p.getByRole('dialog').getByRole('button', { name: /Temp rise/ }).tap(); await p.waitForTimeout(300)
await p.getByLabel('Temperature in °C').tap(); await p.keyboard.type('36.7')
await p.getByRole('button', { name: /Save ovulation/ }).tap(); await p.waitForTimeout(700)
await p.getByRole('button', { name: 'Log ovulation' }).first().tap(); await p.waitForTimeout(600); await p.getByRole('button', { name: /Save ovulation/ }).tap(); await p.waitForTimeout(700)
console.log('ovulations:', (await S()).ovulations.length, JSON.stringify((await S()).ovulations.map(o => o.date)))
// body scroll lock?
await p.getByRole('button', { name: 'Log period' }).first().tap(); await p.waitForTimeout(600)
const y0 = await p.evaluate(() => scrollY); await p.mouse.wheel(0, 600); await p.waitForTimeout(300); console.log('bg scrolled under sheet:', y0, await p.evaluate(() => scrollY))
await b.close()
