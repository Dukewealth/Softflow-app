// QA crawler. Usage: node scripts/i18n/qa.mjs <url> <mode> [w h] [shotPrefix]
// mode = pseudo  -> lists visible text that is NOT going through tx()
// mode = fr|es|en -> takes screenshots and reports overflowing/truncated elements
import { chromium } from 'playwright-core'
import { seed } from './seed.mjs'
const [U = 'http://localhost:4174', mode = 'pseudo', W = 390, H = 844, SHOT = ''] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const leftovers = new Map(), over = [], errs = []
const misses = new Set()
const collect = async (p, where) => { if (mode !== 'pseudo') { (await p.evaluate(() => [...(window.__i18nMiss || [])]).catch(() => [])).forEach(m => misses.add(m)); return }
  const out = await p.evaluate(() => { const r = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (w.nextNode()) { const s = w.currentNode.nodeValue.trim(); const el = w.currentNode.parentElement; if (!s || !/[A-Za-z]{2}/.test(s) || /⟦|⟧/.test(s) || el.closest('script,style,svg title')) continue; r.push(s) }
    document.querySelectorAll('[aria-label],[alt],[placeholder],[title]').forEach(e => ['aria-label', 'alt', 'placeholder', 'title'].forEach(a => { const v = e.getAttribute(a); if (v && /[A-Za-z]{2}/.test(v) && !/⟦/.test(v)) r.push('@' + a + ': ' + v) }))
    return r })
  out.forEach(s => leftovers.has(s) || leftovers.set(s, where)) }
const overflow = async (p, where) => { const r = await p.evaluate((DETAIL) => { const W = innerWidth; return [...document.querySelectorAll('button, [role=tab], a, h1, h2, h3, p, span, label')].filter(e => { const st = getComputedStyle(e); if (e.closest('.sr-only') || (!e.textContent.trim() && e.closest('[aria-hidden=true], .pointer-events-none, .absolute'))) return false; if (st.display === 'none' || e.closest('.overflow-x-auto,[hidden]')) return false; const r = e.getBoundingClientRect(); if (!r.width) return false
      return (r.right > W + 1 && st.position !== 'fixed') || (e.scrollWidth > e.clientWidth + 2 && /hidden|clip/.test(st.overflow + st.overflowX) && e.clientWidth > 0 && st.textOverflow !== 'ellipsis' && !e.querySelector('img,svg')) }).map(e => e.textContent.trim().slice(0, 50) + (DETAIL ? ` [${e.tagName} ${e.className.baseVal ?? e.className} sw=${e.scrollWidth} cw=${e.clientWidth} r=${Math.round(e.getBoundingClientRect().right)}]` : '')) }, !!process.env.QA_DETAIL)
  r.forEach(t => over.push(`${where}: ${t}`))
  const sx = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (sx > 1) over.push(`${where}: PAGE SCROLLS SIDEWAYS by ${sx}px`) }
const ctxFor = async (onb) => { const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, hasTouch: true })
  await ctx.addInitScript(([s, mode, onb]) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear()
    if (!onb) for (const [a, v] of Object.entries(s)) localStorage.setItem(a, typeof v === 'string' ? v : JSON.stringify(v))
    if (mode === 'pseudo') localStorage.setItem('sf-pseudo', '1'); else { localStorage.setItem('sf-lang', mode); localStorage.setItem('sf-i18n-debug', '1') } }, [seed, mode, onb])
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); return [ctx, p] }
const expandAll = async (p, where) => { // open every tab / segmented option / disclosure in view and collect
  const n = await p.locator('[role=tab]').count()
  for (let i = 0; i < n; i++) { const t = p.locator('[role=tab]').nth(i); if (!(await t.isVisible().catch(() => false))) continue; await t.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(250); await collect(p, where); }
  const m = await p.locator('[aria-expanded=false]').count()
  for (let i = 0; i < Math.min(m, 40); i++) { const t = p.locator('[aria-expanded=false]').first(); if (!(await t.isVisible().catch(() => false))) break; await t.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(200) }
  await collect(p, where) }
const shot = async (p, name) => SHOT && p.screenshot({ path: `${SHOT}-${name}.png`, fullPage: true })
// onboarding
{ const [ctx, p] = await ctxFor(true); await p.goto(U, { waitUntil: 'load' }); await p.waitForTimeout(1500)
  for (let s = 0; s < 8; s++) { await collect(p, 'onboarding'); await overflow(p, 'onboarding' + s); await shot(p, 'onboarding-' + s)
    const nx = p.locator('main button, button').filter({ hasText: /⟦|Continue|Next|Let’s begin|Finish|Continuer|C’est parti|Terminer|Continuar|Empecemos|Terminar/ }).last()
    const inp = p.locator('input[autocomplete=given-name]'); if (await inp.isVisible().catch(() => false)) await inp.fill('Amara')
    if (!(await nx.isVisible().catch(() => false))) break; await nx.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900) }
  await ctx.close() }
const [ctx, p] = await ctxFor(false)
for (const t of ['pulse', 'rhythm', 'relief', 'haven', 'profile']) {
  await p.goto(U + '/?tab=' + t, { waitUntil: 'load' }); await p.waitForTimeout(1500)
  for (let y = 0; y < 9000; y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(80) } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500)
  await collect(p, t); await overflow(p, t); await shot(p, t)
  if (t === 'relief') { const tabs = p.locator('[role=tablist]').first().locator('[role=tab]'); const k = await tabs.count(); for (let i = 0; i < k; i++) { await tabs.nth(i).click().catch(() => {}); await p.waitForTimeout(700); await collect(p, t + i); await overflow(p, t + i); await shot(p, `relief-tab${i}`) } }
  await expandAll(p, t)
}
for (const path of ['/help', '/privacy', '/terms', '/support', '/install']) { await p.goto(U + path, { waitUntil: 'load' }); await p.waitForTimeout(1200); await collect(p, path); await overflow(p, path); await expandAll(p, path); if (path === '/help') await shot(p, 'help') }
// sheets: log period from Home
await p.goto(U + '/?tab=pulse', { waitUntil: 'load' }); await p.waitForTimeout(1200)
for (const re of [/^(Log period|Noter mes règles|Registrar regla)$/i, /^(Log ovulation|Noter l’ovulation|Registrar ovulación)$/i]) { const btn = p.getByRole('button', { name: re }).first(); if (await btn.isVisible().catch(() => false)) { await btn.click().catch(() => {}); await p.waitForTimeout(900); await collect(p, 'sheet'); await overflow(p, 'sheet'); await shot(p, 'sheet-' + (re.source.slice(0, 6).replace(/\W/g, ''))); await p.keyboard.press('Escape'); await p.waitForTimeout(500) } }
console.log('ERRORS', errs.length, errs.slice(0, 3).join(' | '))
console.log('OVERFLOW', over.length); [...new Set(over)].slice(0, 60).forEach(x => console.log('  ' + x))
if (mode !== 'pseudo') { console.log('MISSING', misses.size); [...misses].forEach(m => console.log('  ' + m.slice(0, 120))) }
if (mode === 'pseudo') { console.log('UNTRANSLATED', leftovers.size); for (const [s, w] of leftovers) console.log(`  [${w}] ${s.slice(0, 120)}`) }
await b.close()
