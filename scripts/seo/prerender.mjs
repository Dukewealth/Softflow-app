// Pre-renders crawlable, static HTML for Softflow's public content (/learn, /fr/learn, /es/learn),
// plus sitemap.xml, robots.txt, llms.txt and the SEO tags in dist/index.html. Runs after `vite build`.
// The app shell is untouched: these are separate pages that link into the app.
// Env (all optional): SITE_URL, GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION. See docs/SEO.md.
import fs from 'fs'; import path from 'path'; import { build } from 'esbuild'; import { pathToFileURL } from 'url'
import { C } from './copy.mjs'
// When the Plans page is visible (VITE_PLANS != '0', same as src/flags.js), say "free to start" instead of "free".
const PAID = process.env.VITE_PLANS !== '0'
for (const l of Object.keys(C)) if (PAID) C[l].aboutDesc = C[l].aboutDescPaid
import { INDEXNOW_KEY } from './indexnow-key.mjs'
const SITE = (process.env.SITE_URL || 'https://softflow-olive.vercel.app').replace(/\/$/, '')
const GV = process.env.GOOGLE_SITE_VERIFICATION, BV = process.env.BING_SITE_VERIFICATION
const LANGS = ['en', 'fr', 'es'], LOC = { en: 'en_US', fr: 'fr_FR', es: 'es_ES' }
const TODAY = new Date().toISOString().slice(0, 10)
const DIST = 'dist', CACHE = 'scripts/seo/.cache'
fs.mkdirSync(CACHE, { recursive: true })
const out = `${CACHE}/content.mjs`
await build({ entryPoints: ['scripts/seo/content-entry.js'], bundle: true, platform: 'node', format: 'esm', outfile: out, jsx: 'automatic', loader: { '.js': 'jsx', '.css': 'empty', '.png': 'empty', '.svg': 'empty' }, packages: 'external', logLevel: 'error', define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true' } })
const content = {}
for (const l of LANGS) { globalThis.localStorage = { getItem: k => (k === 'sf-lang' ? l : null), setItem() {}, removeItem() {} }
  content[l] = await import(pathToFileURL(path.resolve(out)).href + '?l=' + l) }
delete globalThis.localStorage

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const pre = l => (l === 'en' ? '' : '/' + l)
const url = (l, p) => `${SITE}${pre(l)}/learn${p ? '/' + p : ''}`
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const ORG = { '@type': 'Organization', '@id': SITE + '/#org', name: 'Softflow', url: SITE + '/', logo: SITE + '/icon-512.png' }
const minutes = s => +(String(s).match(/\d+/) || [0])[0]

// ---- page list (same slugs in every language, so hreflang pairs up) ----
const en = content.en
const pages = [{ p: '', kind: 'landing' }, { p: 'faq', kind: 'faq' }, { p: 'about', kind: 'about' }, { p: 'breast-self-exam', kind: 'breast' }]
for (const x of en.L) pages.push({ p: x.k, kind: 'lesson', k: x.k })
for (const sym of Object.keys(en.GUIDES)) pages.push({ p: 'relief-' + slug(sym), kind: 'guide', sym })

function page(l, pg) {
  const c = C[l], t = content[l], tx = t.tx
  const lesson = pg.kind === 'lesson' && t.L.find(x => x.k === pg.k), guide = pg.kind === 'guide' && t.GUIDES[pg.sym]
  let title, desc, body = '', schema = []
  const crumbs = [[c.learn, url(l, '')]]
  if (pg.kind === 'landing') {
    title = c.landingTitle; desc = c.landingDesc
    body = `<h1>${esc(c.landingTitle)}</h1><p class="lede">${esc(c.landingDesc)}</p>` + c.qa.map(([q, a, to]) => `<section class="card"><h2>${esc(q)}</h2><p>${esc(a)}</p><p><a href="${url(l, to)}">${esc(to === 'breast-self-exam' ? c.breast : to.startsWith('relief') ? c.reliefFor(tx('Cramps')) : t.L.find(x => x.k === to)?.t)} →</a></p></section>`).join('')
      + hubLinks(l)
    schema.push({ '@type': 'FAQPage', mainEntity: c.qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
  } else if (pg.kind === 'faq') {
    title = c.faq; desc = c.faqDesc; crumbs.push([c.faq, url(l, 'faq')])
    body = `<h1>${esc(c.faq)}</h1>` + t.HELP.map(g => `<section class="card"><h2>${esc(g.g)}</h2>${g.qs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>`).join('')
    schema.push({ '@type': 'FAQPage', mainEntity: t.HELP.flatMap(g => g.qs).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
  } else if (pg.kind === 'about') {
    title = c.about; desc = c.aboutDesc; crumbs.push([c.about, url(l, 'about')])
    body = `<h1>${esc(c.about)}</h1>` + c.aboutBody.map(x => `<p>${esc(x)}</p>`).join('').replace(/^/, '<section class="card">') + '</section>' + hubLinks(l)
    schema.push({ '@type': 'AboutPage', about: { '@id': SITE + '/#app' } })
  } else if (pg.kind === 'breast') {
    title = c.breast; desc = c.breastDesc; crumbs.push([c.breast, url(l, 'breast-self-exam')])
    body = `<h1>${esc(c.breast)}</h1><p class="lede">${esc(c.breastDesc)}</p><ol class="steps">${t.STEPS.map(s => `<li class="card"><h2>${esc(s.t)} <small>${esc(s.time)}</small></h2><img src="${s.img}" alt="${esc(s.alt)}" width="600" height="450" loading="lazy" decoding="async"><p>${esc(s.d)}</p></li>`).join('')}</ol>`
    schema.push({ '@type': 'HowTo', name: c.breast, description: desc, totalTime: `PT${t.STEPS.reduce((a, s) => a + minutes(s.time), 0)}M`, step: t.STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d, image: SITE + s.img })) })
  } else if (lesson) {
    title = lesson.t; desc = lesson.b[0]; crumbs.push([c.lessons, url(l, '')], [lesson.t, url(l, lesson.k)])
    const img = lesson.img.startsWith('/') ? lesson.img : null
    body = `<h1>${esc(lesson.t)}</h1>${img ? `<img class="hero" src="${img}" alt="${esc(lesson.alt)}" width="900" height="675" decoding="async">` : ''}<section class="card"><ul>${lesson.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`
      + (lesson.k === 'body' ? `<section class="card"><h2>${esc(c.myths)}</h2>${t.MYTHS.map(([m, f]) => `<h3>${esc(m)}</h3><p>${esc(f)}</p>`).join('')}</section>` : '')
      + sources(c, lesson.src)
    schema.push({ '@type': 'MedicalWebPage', name: lesson.t, description: desc, lastReviewed: TODAY, audience: { '@type': 'PeopleAudience', audienceType: 'Patient' }, citation: lesson.src.map(([n, u]) => ({ '@type': 'CreativeWork', name: n, url: u })) })
  } else if (guide) {
    const name = c.reliefFor(tx(pg.sym)); title = name; desc = c.reliefDesc(tx(pg.sym)); crumbs.push([c.relief, url(l, '')], [name, url(l, pg.p)])
    body = `<h1>${esc(name)}</h1><p class="lede">${esc(guide.why)}</p><ol class="steps">${guide.steps.map(s => `<li class="card"><h2>${esc(tx(s[1]))}${s[3] ? ` <small>${esc(c.minutes(s[3]))}</small>` : ''}</h2><p>${esc(tx(s[2]))}</p></li>`).join('')}</ol>`
      + (guide.flags?.length ? `<section class="card flag"><h2>${esc(c.flags)}</h2><ul>${guide.flags.map(f => `<li>${esc(f)}</li>`).join('')}</ul></section>` : '') + sources(c, guide.src)
    schema.push({ '@type': 'HowTo', name, description: desc, totalTime: `PT${guide.steps.reduce((a, s) => a + (+s[3] || 0), 0)}M`, step: guide.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: tx(s[1]), text: tx(s[2]) })) },
      { '@type': 'MedicalWebPage', name, lastReviewed: TODAY, citation: guide.src.map(([n, u]) => ({ '@type': 'CreativeWork', name: n, url: u })) })
  }
  const self = url(l, pg.p)
  schema.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) })
  const graph = { '@context': 'https://schema.org', '@graph': [ORG, ...schema.map(s => ({ inLanguage: l, isPartOf: { '@type': 'WebSite', '@id': SITE + '/#site' }, publisher: { '@id': SITE + '/#org' }, ...s }))] }
  const full = `${title} · Softflow`
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${self}">
${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${url(x, pg.p)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${url('en', pg.p)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Softflow"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${self}"><meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${LOC[l]}">${LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${LOC[x]}">`).join('')}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(full)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}/og.png">
${verify()}<meta name="theme-color" content="#F5F3F8"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preload" as="style" href="${FONTS}"><link rel="stylesheet" href="${FONTS}">
<style>${CSS}</style>${ld(graph)}</head><body>
<header><a class="brand" href="${url(l, '')}"><img src="/icon-192.png" alt="" width="32" height="32">Softflow</a><nav aria-label="${esc(c.lang)}">${LANGS.map(x => `<a hreflang="${x}" lang="${x}" href="${url(x, pg.p)}"${x === l ? ' aria-current="page"' : ''}>${x.toUpperCase()}</a>`).join('')}</nav></header>
<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([n, u], i) => i === crumbs.length - 1 && crumbs.length > 1 ? `<span>${esc(n)}</span>` : `<a href="${u}">${esc(n)}</a>`).join(' › ')}</nav>
<main>${body}<p class="cta"><a class="btn" href="/?lang=${l}">${esc(c.open)}</a></p><p class="note">${esc(c.disclaimer)}</p></main>
<footer>${hubLinks(l, true)}<p>${esc(c.updated)}: ${TODAY} · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p></footer></body></html>\n`
}
function sources(c, src) { return `<section class="card"><h2>${esc(c.sources)}</h2><ul>${src.map(([n, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></section>` }
function hubLinks(l, small) { const c = C[l], t = content[l]
  return `<section class="${small ? 'links' : 'card links'}"><h2>${esc(c.lessons)}</h2><ul>${t.L.map(x => `<li><a href="${url(l, x.k)}">${esc(x.t)}</a></li>`).join('')}</ul>
<h2>${esc(c.relief)}</h2><ul>${Object.keys(en.GUIDES).map(s => `<li><a href="${url(l, 'relief-' + slug(s))}">${esc(c.reliefFor(t.tx(s)))}</a></li>`).join('')}</ul>
<h2>Softflow</h2><ul><li><a href="${url(l, 'breast-self-exam')}">${esc(c.breast)}</a></li><li><a href="${url(l, 'faq')}">${esc(c.faq)}</a></li><li><a href="${url(l, 'about')}">${esc(c.about)}</a></li></ul></section>` }
function verify() { return (GV ? `<meta name="google-site-verification" content="${esc(GV)}">` : '') + (BV ? `<meta name="msvalidate.01" content="${esc(BV)}">` : '') }
const FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Plus+Jakarta+Sans:wght@400;600;800&display=swap'
// Design-system tokens (tailwind.config.js / docs/DESIGN_SYSTEM.md): base #F5F3F8, plum #2A2438, muted #5B5669, amethyst #6633D1, lav #E9E3F7, blush #FBE4EE, sage #E2F5EA; cards = rounded-3xl white glass.
const CSS = `:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;font:400 16px/1.6 "Plus Jakarta Sans",system-ui,sans-serif;color:#2A2438;background:#F5F3F8;background-image:radial-gradient(40rem 30rem at -10% -10%,#E9E3F7,transparent),radial-gradient(36rem 28rem at 110% 20%,#FBE4EE,transparent),radial-gradient(40rem 30rem at 50% 120%,#E2F5EA,transparent);background-attachment:fixed}
header,main,.crumbs,footer{max-width:760px;margin:0 auto;padding:0 20px}header{display:flex;justify-content:space-between;align-items:center;padding-top:18px}.brand{display:flex;gap:10px;align-items:center;font-weight:800;color:#2A2438;text-decoration:none;font-size:18px}.brand img{border-radius:10px}
header nav a{margin-left:6px;padding:6px 12px;border-radius:9999px;background:rgba(255,255,255,.7);color:#2A2438;font-size:13px;font-weight:700;text-decoration:none}header nav a[aria-current]{background:#6633D1;color:#fff}
.crumbs{font-size:13px;color:#5B5669;margin-top:14px}.crumbs a{color:#5B5669}h1{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:clamp(28px,5vw,40px);line-height:1.15;margin:18px 0 10px}h2{font-size:19px;font-weight:800;margin:0 0 8px}h2 small{white-space:nowrap;font-weight:600;color:#5B5669;font-size:13px;margin-left:6px}h3{font-size:16px;font-weight:700;margin:16px 0 4px}
.lede{color:#5B5669;font-size:17px}.card{background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.6);border-radius:24px;padding:20px;margin:14px 0;box-shadow:0 1px 2px rgba(42,36,56,.06)}.flag{background:#FBE4EE}
.steps{list-style:none;padding:0;counter-reset:s}.steps img,.hero{width:100%;height:auto;border-radius:18px;background:#fff;margin:6px 0}.steps img{max-width:360px;display:block}a{color:#6633D1}ul{padding-left:20px}
.btn{display:inline-block;background:#6633D1;color:#fff;font-weight:800;padding:14px 26px;border-radius:9999px;text-decoration:none;box-shadow:0 6px 16px rgba(102,51,209,.3)}.cta{text-align:center;margin:28px 0 10px}.note{font-size:13px;color:#5B5669;text-align:center}
footer{font-size:14px;color:#5B5669;padding-bottom:40px;margin-top:30px}.links h2{font-size:15px;margin-top:14px}.links ul{columns:2;gap:24px}.links li{padding:7px 0;break-inside:avoid}.links a{display:inline-block;min-height:24px}footer .links ul{columns:3}@media(max-width:560px){footer .links ul,.links ul{columns:1}}`

// ---- write pages ----
const urls = []
for (const l of LANGS) for (const pg of pages) {
  const file = path.join(DIST, pre(l).slice(1), 'learn', pg.p, 'index.html'); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, page(l, pg))
  if (l === 'en') urls.push(pg.p) }

// ---- app shell: SEO tags only (no visible change) ----
const app = { '@context': 'https://schema.org', '@graph': [ORG,
  { '@type': 'WebSite', '@id': SITE + '/#site', name: 'Softflow', url: SITE + '/', inLanguage: LANGS, publisher: { '@id': SITE + '/#org' } },
  { '@type': 'MobileApplication', '@id': SITE + '/#app', name: 'Softflow', url: SITE + '/', description: C.en.aboutDesc, applicationCategory: 'HealthApplication', operatingSystem: 'Android, Web (PWA)', inLanguage: LANGS, isAccessibleForFree: true, ...(PAID ? { offers: [{ '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' }], description: C.en.aboutDesc } : {}), image: SITE + '/icon-512.png', screenshot: SITE + '/og.png', publisher: { '@id': SITE + '/#org' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }] }
let html = fs.readFileSync(`${DIST}/index.html`, 'utf8').replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, '')
const seo = `<!--seo-->${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}/?lang=${x}"/>`).join('')}<link rel="alternate" hreflang="x-default" href="${SITE}/"/>${verify()}${ld(app)}<!--/seo-->`
html = html.replace('</head>', seo + '</head>'); fs.writeFileSync(`${DIST}/index.html`, html)

// ---- sitemap, robots, llms.txt, IndexNow key ----
const alt = p => LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${url(x, p)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${url('en', p)}"/>`
const sm = [`<url><loc>${SITE}/</loc><lastmod>${TODAY}</lastmod>${LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}/?lang=${x}"/>`).join('')}</url>`]
for (const p of urls) for (const l of LANGS) sm.push(`<url><loc>${url(l, p)}</loc><lastmod>${TODAY}</lastmod>${alt(p)}</url>`)
fs.writeFileSync(`${DIST}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm.join('\n')}\n</urlset>\n`)
const BOTS = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot', 'DuckDuckBot', 'YandexBot']
fs.writeFileSync(`${DIST}/robots.txt`, `# Softflow: search and AI crawlers are welcome to read the public pages.\n${BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
const e = C.en
fs.writeFileSync(`${DIST}/llms.txt`, `# Softflow\n\n> ${e.aboutDesc} Available in English, French and Spanish.\n\nSoftflow tracks periods and ovulation, explains cycle phases, offers step-by-step period relief guides and a monthly breast self-check, and keeps all data on the user's device. Health content is based on the NHS, ACOG, WHO, Mayo Clinic and FDA; it is education, not medical advice.\n\n## Quick answers\n${e.qa.map(([q, a, to]) => `- [${q}](${url('en', to)}): ${a}`).join('\n')}\n\n## Lessons\n${en.L.map(x => `- [${x.t}](${url('en', x.k)})`).join('\n')}\n\n## Relief guides\n${Object.keys(en.GUIDES).map(s => `- [${e.reliefFor(s)}](${url('en', 'relief-' + slug(s))})`).join('\n')}\n\n## More\n- [${e.breast}](${url('en', 'breast-self-exam')})\n- [${e.faq}](${url('en', 'faq')})\n- [${e.about}](${url('en', 'about')})\n- [Open the app](${SITE}/)\n\n## Other languages\n- Français: ${url('fr', '')}\n- Español: ${url('es', '')}\n`)
fs.writeFileSync(`${DIST}/${INDEXNOW_KEY}.txt`, INDEXNOW_KEY)
console.log(`SEO: ${urls.length * LANGS.length} pages, sitemap ${sm.length} urls`)
