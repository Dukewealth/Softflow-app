// Missing-key check (runs in `npm run build`). Every tx("…") literal in src, plus src/locales/dynamic-keys.js,
// must have a translation in every locale, with the same {0}-style placeholders.
import { parse } from '@babel/parser'
import traverseM from '@babel/traverse'
import fs from 'fs'
const traverse = traverseM.default
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`])
const files = walk('src').filter(f => /\.jsx?$/.test(f) && !f.includes('/locales/'))
const keys = new Map()
for (const f of files) { if (!fs.existsSync(f)) continue
  const ast = parse(fs.readFileSync(f, 'utf8'), { sourceType: 'module', plugins: ['jsx'] })
  traverse(ast, { CallExpression(p) { const c = p.node.callee; if ((c.name === 'tx') && p.node.arguments[0]?.type === 'StringLiteral') keys.set(p.node.arguments[0].value, f)
    if (c.name === 'tx' && p.node.arguments[0]?.type === 'ConditionalExpression') for (const b of [p.node.arguments[0].consequent, p.node.arguments[0].alternate]) if (b.type === 'StringLiteral') keys.set(b.value, f) } }) }
const dyn = (await import('../../src/locales/dynamic-keys.js')).default; dyn.forEach(k => keys.set(k, 'dynamic-keys'))
const ph = s => (s.match(/\{\d+\}/g) || []).sort().join()
let bad = 0
for (const lang of ['fr', 'es']) { const d = (await import(`../../src/locales/${lang}.js`)).default; const miss = [], badph = []
  for (const [k, f] of keys) { if (!(k in d)) miss.push(`${k}  (${f})`); else if (ph(k) !== ph(d[k])) badph.push(k) }
  const stale = Object.keys(d).filter(k => !keys.has(k))
  console.log(`${lang}: ${keys.size - miss.length}/${keys.size} translated, ${stale.length} unused`)
  if (process.argv.includes('--list')) miss.forEach(m => console.log('  missing: ' + m))
  badph.forEach(k => console.log(`  ${lang} placeholder mismatch: ${k}`)); bad += miss.length + badph.length }
if (process.argv.includes('--dump')) fs.writeFileSync('/tmp/i18n-keys.json', JSON.stringify([...keys.keys()], null, 1))
if (bad) { console.error(`i18n check failed: ${bad} problems (node scripts/i18n/check.mjs --list)`); process.exit(1) } else console.log('i18n check OK')
