import { chromium, devices } from 'playwright-core'
const U = 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const d = { ...devices['iPhone 14 Pro'] }; delete d.defaultBrowserType
const errs = []; const R = (k, v) => console.log(k, JSON.stringify(v))
for (const w of [360, 390, 430]) {
  const ctx = await b.newContext({ ...d, viewport: { width: w, height: 800 } }); await ctx.addInitScript(() => { sessionStorage.setItem("sf-intro", "1"); localStorage.setItem("sf-onboarded", "1") }); await ctx.addInitScript(() => localStorage.setItem('sf-install-dismissed', '1'))
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(U + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(500)
  const geo = async () => p.evaluate(() => { const n = document.querySelector('nav').getBoundingClientRect(); return { navR: Math.round(n.right), vw: innerWidth, btns: [...document.querySelectorAll('nav button')].map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.right) <= Math.round(n.right) - 4] }) } })
  for (const t of ['Home', 'Cycle', 'Care', 'Haven', 'Profile']) { await p.locator(`nav button[aria-label^="${t === "Profile" ? "Me" : t}"]`).tap(); await p.waitForTimeout(450); const g = await geo(); R(w + ' ' + t, g.btns.map(x => x.join('/')).join(' ')) }
  await p.locator('nav').screenshot({ path: `shots/nav-${w}.png` })
  await p.locator('nav button[aria-label="Home"]').tap(); await p.waitForTimeout(400); await p.locator('nav').screenshot({ path: `shots/nav-${w}-home.png` })
  if (w === 390) {
    await p.getByRole('button', { name: 'Open your profile' }).tap(); await p.waitForTimeout(500); R('avatar -> profile tab', [p.url(), await p.locator('nav button[aria-label^="Me"]').getAttribute('aria-current'), await p.title()])
    await p.screenshot({ path: 'shots/profile-tab-390.png' })
    await p.goto(U + '/profile'); await p.waitForTimeout(600); R('/profile deeplink', [p.url(), await p.getByRole('heading', { name: 'Your profile' }).isVisible(), await p.getByRole('button', { name: 'Back', exact: true }).count()])
    await p.goto(U + '/?tab=profile'); await p.waitForTimeout(600); R('?tab=profile', await p.getByRole('heading', { name: 'Your profile' }).isVisible())
    await p.locator('nav button[aria-label="Haven"]').tap(); await p.waitForTimeout(400); await p.getByText('Your profile & data').tap(); await p.waitForTimeout(500); R('haven link', await p.getByRole('heading', { name: 'Your profile' }).isVisible())
    await p.locator('nav button[aria-label="Home"]').tap(); await p.waitForTimeout(300); await p.locator('nav button[aria-label^="Me"]').tap(); await p.waitForTimeout(300)
    R('kept mounted', await p.locator('main').count())
    await p.goto(U + '/?tab=bogus'); await p.waitForTimeout(500); R('bogus tab -> home', await p.getByText(/So glad you’re here/).isVisible())
  }
  await ctx.close()
}
R('errors', errs); await b.close()
