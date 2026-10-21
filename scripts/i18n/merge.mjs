// Merge translator TSV files (index \t fr \t es, index into a keys JSON) into src/locales/{fr,es}.js
import fs from 'fs'
const [keysFile, ...tsvs] = process.argv.slice(2)
const keys = JSON.parse(fs.readFileSync(keysFile, 'utf8'))
const load = l => { try { const s = fs.readFileSync(`src/locales/${l}.js`, 'utf8'); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)) } catch { return {} } }
const D = { fr: load('fr'), es: load('es') }
for (const f of tsvs) for (const line of fs.readFileSync(f, 'utf8').split('\n')) { if (!line.trim()) continue
  const [i, fr, es] = line.split('\t'); const k = /^extra/.test(f.split('/').pop()) ? i.replace(/\\n/g, '\n') : keys[+i]; if (k == null) { console.error('bad index', i); continue }
  const un = s => s.replace(/\\n/g, '\n'); D.fr[k] = un(fr); D.es[k] = un(es) }
for (const l of ['fr', 'es']) { const sorted = Object.fromEntries(Object.entries(D[l]).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(`src/locales/${l}.js`, `// ${l === 'fr' ? 'Français' : 'Español'} translations. Keys are the English source strings (see docs/I18N.md).\nexport default ${JSON.stringify(sorted, null, 1)}\n`) }
console.log('fr', Object.keys(D.fr).length, 'es', Object.keys(D.es).length)
