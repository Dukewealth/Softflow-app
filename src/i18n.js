// Lightweight i18n. English source strings are the keys; src/locales/<lang>.js map them to translations.
// The language is read once at start-up, so module-level content can be translated too.
// Changing language saves it and reloads the app (see setLang).
// Only the active language's dictionary is loaded: src/main.jsx fetches it into globalThis.__sfDicts before the app starts
// (the SEO prerender sets all of them). English needs none.
export const LANGS = [{ id: 'en', name: 'English' }, { id: 'fr', name: 'Français' }, { id: 'es', name: 'Español' }]
const IDS = ['fr', 'es']
const DICTS = globalThis.__sfDicts || (globalThis.__sfDicts = {})
const ls = (() => { try { return globalThis.localStorage } catch { return null } })()
const detect = () => {
  const q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('lang') } catch { return null } })() // ?lang=fr from the /learn pages and hreflang links
  if (q && (q === 'en' || IDS.includes(q))) { ls?.setItem('sf-lang', q); return q }
  const saved = ls?.getItem('sf-lang'); if (saved && (saved === 'en' || IDS.includes(saved))) return saved
  const nav = [].concat(globalThis.navigator?.languages || globalThis.navigator?.language || [])
  for (const l of nav) { const b = String(l).slice(0, 2).toLowerCase(); if (b === 'en' || IDS.includes(b)) return b }
  return 'en'
}
export const LANG = detect()
export const LOCALE = (() => { const nav = [].concat(globalThis.navigator?.languages || []); return nav.find(l => l.slice(0, 2).toLowerCase() === LANG) || LANG })()
export const DIR = 'ltr' // set to 'rtl' for Arabic etc. (see docs/I18N.md)
const PSEUDO = LANG === 'en' && ls?.getItem('sf-pseudo') === '1' // QA: wraps every translated string in ⟦ ⟧ to spot untranslated text
const D = PSEUDO ? new Proxy({}, { get: (_, k) => '⟦' + String(k) + '⟧' }) : (DICTS[LANG] || {})
const fill = (s, a) => { if (!a) return s; const parts = s.split(/\{(\d+)\}/); if (parts.length === 1) return s
  if (a.every(v => v == null || typeof v !== 'object')) return parts.map((p, i) => i % 2 ? (a[p] ?? '') : p).join('')
  return parts.map((p, i) => i % 2 ? a[p] : p) } // React nodes inside: return an array React can render
const VALS = new Set(Object.values(DICTS[LANG] || {}))
const MISS = ls?.getItem('sf-i18n-debug') === '1' ? (globalThis.__i18nMiss = new Set()) : null
export const tx = (s, a) => { const v = D[s]; if (v == null && MISS && !VALS.has(s) && LANG !== 'en' && typeof s === 'string' && /[A-Za-z]/.test(s)) MISS.add(s); return fill(v ?? s, a) }
export const txIn = (lang, s, a) => fill(((DICTS[lang] || {})[s] ?? s), a)
export const setLang = id => { ls?.setItem('sf-lang', id); globalThis.location?.reload() }
export const fmtNum = (n, o) => new Intl.NumberFormat(LOCALE, o).format(n)
if (globalThis.document) { document.documentElement.lang = LANG; document.documentElement.dir = DIR }
