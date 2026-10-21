// Tells Bing, Yandex and other IndexNow engines about every URL in the live sitemap.
// Run after a production deploy: node scripts/seo/indexnow.mjs   (SITE_URL to override)
import { INDEXNOW_KEY as key } from './indexnow-key.mjs'
const SITE = (process.env.SITE_URL || 'https://softflow-olive.vercel.app').replace(/\/$/, ''), host = new URL(SITE).host
const k = await fetch(`${SITE}/${key}.txt`); if (!k.ok || (await k.text()).trim() !== key) throw new Error('Key file is not live at ' + SITE)
const urlList = [...(await (await fetch(SITE + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `${SITE}/${key}.txt`, urlList }) })
console.log(`IndexNow: ${urlList.length} URLs → HTTP ${r.status} ${r.statusText}`)
