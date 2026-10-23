import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const errs=[]
for (const lang of ['en','fr','es']) {
  const c = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2 })
  await c.addInitScript(l => { localStorage.setItem('sf-lang', l); localStorage.setItem('sf-profile', JSON.stringify({name:'Ama',onboarded:true})); localStorage.setItem('sf-cycle', JSON.stringify({periods:['2026-10-10']})) }, lang)
  const p = await c.newPage(); p.on('pageerror', e => errs.push(lang+' '+e.message))
  await p.goto('http://localhost:4173/?tab=haven&section=grow'); await p.waitForTimeout(3500)
  const h = p.getByText(/Recommended reads|Lectures conseillées|Lecturas recomendadas/).first()
  await h.scrollIntoViewIfNeeded().catch(e=>errs.push(lang+' no heading')); await p.waitForTimeout(800)
  await p.screenshot({ path:`/workspace/shots/books/shelf-${lang}.png` })
  if (lang==='en') { await p.getByText('The Power of Your Mind').first().click(); await p.waitForTimeout(1200); await p.screenshot({ path:'/workspace/shots/books/sheet-en.png' })
    const href = await p.locator('a', {hasText:'Find the book on Open Library'}).getAttribute('href'); console.log('href', href) }
  await c.close() }
console.log('errors', errs); await b.close()
