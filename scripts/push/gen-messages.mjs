// Builds api/_lib/pushMessages.json: the server's daily check-in texts in EN/FR/ES, from the same lines the app uses (src/notify.js, no cycle data)
// Titles carry "{name}": the service worker fills in her name from this device only (the server never knows it).
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
if (process.argv[2]) {
  const lang = process.argv[2]
  globalThis.localStorage = { getItem: k => k === 'sf-lang' ? lang : null, setItem() {}, removeItem() {} }
  globalThis.__sfDicts = lang === 'en' ? {} : { [lang]: (await import(`../../src/locales/${lang}.js`)).default }
  const { compose } = await import('../../src/notify.js'); const { tx } = await import('../../src/i18n.js')
  const out = { love: tx('love') }
  for (const slot of ['morning', 'afternoon', 'evening']) out[slot] = Array.from({ length: 14 }, (_, day) => { const n = compose({ phase: null, slot, name: '\u0001', day }); return { t: n.title.replace('\u0001', '{name}'), b: n.body, r: n.route } })
  process.stdout.write(JSON.stringify(out))
} else {
  const all = Object.fromEntries(['en', 'fr', 'es'].map(l => [l, JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname, l]).toString())]))
  writeFileSync(new URL('../../api/_lib/pushMessages.json', import.meta.url), JSON.stringify(all, null, 1)); console.log('pushMessages.json written')
}
