// Boot: fetch only the active language's dictionary (fr/es ≈ 175 kB each) before the app modules evaluate,
// because module-level content is translated once at import time (see src/i18n.js).
const lang = (() => { try { const q = new URLSearchParams(location.search).get('lang'); if (q) return q; const s = localStorage.getItem('sf-lang'); if (s) return s } catch {}
  for (const l of [].concat(navigator.languages || navigator.language || [])) { const b = String(l).slice(0, 2).toLowerCase(); if (b === 'en' || b === 'fr' || b === 'es') return b } return 'en' })()
const dicts = { fr: () => import('./locales/fr.js'), es: () => import('./locales/es.js') }
;(dicts[lang] ? dicts[lang]().then(m => { (globalThis.__sfDicts ||= {})[lang] = m.default }).catch(() => {}) : Promise.resolve()).then(() => import('./boot.jsx'))
