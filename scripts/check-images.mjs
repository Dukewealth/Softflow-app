// Fails if any Unsplash photo ID is referenced more than once (resolving ID.x aliases)
import fs from 'fs'; import path from 'path'
const files = []; const walk = d => fs.readdirSync(d).forEach(f => { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : /\.(jsx?|html)$/.test(f) && files.push(p) }); walk('src'); files.push('index.html')
const data = fs.readFileSync('src/data.js', 'utf8')
const alias = {}; for (const m of data.matchAll(/(\w+):\s*'(photo-[\w-]+)'/g)) alias[m[1]] = m[2]
const pxAlias = {}; const pxm = data.match(/export const PX = \{([^}]*)\}/); if (pxm) for (const m of pxm[1].matchAll(/(\w+):\s*(\d+)/g)) pxAlias[m[1]] = 'pexels-' + m[2]
const uses = {}
const add = (id, where) => (uses[id] ||= []).push(where)
for (const f of files) { let s = fs.readFileSync(f, 'utf8')
  if (f.endsWith('data.js')) s = s.replace(/export const ID = \{[\s\S]*?\n\}/, '').replace(/export const PX = \{[^}]*\}/, '') // definitions aren't uses
  s.split('\n').forEach((l, i) => { if (/const PRELOAD/.test(l)) return; const isLocal = /const LOCAL/.test(l); for (const m of l.matchAll(/photo-\d+-[0-9a-f]+/g)) add(m[0], `${f}:${i + 1}`); for (const m of l.matchAll(/ID\.(\w+)/g)) alias[m[1]] && add(alias[m[1]], `${f}:${i + 1}`)
    if (!isLocal) for (const m of l.matchAll(/PX\.(\w+)/g)) pxAlias[m[1]] && add(pxAlias[m[1]], `${f}:${i + 1}`)
    for (const m of l.matchAll(/images\.pexels\.com\/photos\/(\d+)/g)) add('pexels-' + m[1], `${f}:${i + 1}`)
    for (const m of l.matchAll(/['"`](\/images\/[\w.-]+)/g)) add(m[1], `${f}:${i + 1}`) }) }
const dup = Object.entries(uses).filter(([, w]) => w.length > 1)
console.log(`${Object.keys(uses).length} unique photos referenced`)
for (const k of Object.keys(alias)) if (!uses[alias[k]]) console.log('unused alias:', k)
// local files: also catch byte-identical copies under different names
import crypto from 'crypto'
const seen = {}; if (fs.existsSync('public/images')) for (const f of fs.readdirSync('public/images')) { const h = crypto.createHash('md5').update(fs.readFileSync('public/images/' + f)).digest('hex'); if (seen[h]) dup.push([f, ['same bytes as ' + seen[h]]]); seen[h] = f
  if (!uses['/images/' + f]) console.log('unused local image:', f) }
const pxIds = Object.values(pxAlias); if (new Set(pxIds).size !== pxIds.length) dup.push(['PX', ['duplicate Pexels id in PX map']])
if (dup.length) { dup.forEach(([id, w]) => console.log('DUPLICATE', id, w.join(', '))); process.exit(1) } else console.log('OK: no duplicates')
