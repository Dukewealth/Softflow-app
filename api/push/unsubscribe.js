import { idOf, limited, headers, readJson, ipOf } from '../_lib/push.js'
import { removeId } from '../_lib/store.js'
export default async function handler(req, res) {
  headers(res)
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  if (limited('u' + ipOf(req), 10)) return res.status(429).json({ error: 'slow down' })
  const b = await readJson(req); const ep = b?.endpoint
  if (typeof ep !== 'string' || !/^https:\/\//.test(ep) || ep.length > 1024) return res.status(400).json({ error: 'invalid' })
  try { await removeId(idOf(ep)); return res.status(200).json({ ok: true }) } catch { return res.status(500).json({ error: 'store' }) }
}
