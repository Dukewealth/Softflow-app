import { parseSub, limited, headers, readJson, ipOf } from '../_lib/push.js'
import { save } from '../_lib/store.js'
export default async function handler(req, res) {
  headers(res)
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  if (!/application\/json/.test(req.headers['content-type'] || '')) return res.status(415).json({ error: 'type' })
  if (limited('s' + ipOf(req), 10)) return res.status(429).json({ error: 'slow down' })
  const rec = parseSub(await readJson(req)); if (!rec) return res.status(400).json({ error: 'invalid' })
  try { await save(rec); return res.status(200).json({ ok: true }) } catch { return res.status(500).json({ error: 'store' }) }
}
