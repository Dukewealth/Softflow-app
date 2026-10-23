// Hourly: send the check-in to every device whose local hour matches one of its slots. Auth: Authorization: Bearer CRON_SECRET.
// Manual: ?slot=morning&wide=1 sends the morning note to devices where it is currently morning (05-11 local). ?dry=1 counts only.
import webpush from 'web-push'
import { timingSafeEqual } from 'node:crypto'
import { parsePath, dueSlot, message, headers, limited, ipOf, SLOTS } from '../_lib/push.js'
import { listAll, readSub } from '../_lib/store.js'
import { del } from '@vercel/blob'
const authed = req => { const want = Buffer.from(`Bearer ${(process.env.CRON_SECRET || '').trim()}`), got = Buffer.from(String(req.headers.authorization || ''))
  return !!process.env.CRON_SECRET && want.length === got.length && timingSafeEqual(want, got) }
export default async function handler(req, res) {
  headers(res)
  if (limited('d' + ipOf(req), 30)) return res.status(429).json({ error: 'slow down' })
  if (!authed(req)) return res.status(401).json({ error: 'auth' })
  webpush.setVapidDetails('mailto:hello@softflow.app', process.env.VAPID_PUBLIC_KEY.trim(), process.env.VAPID_PRIVATE_KEY.trim())
  const q = req.query || {}, slot = SLOTS.includes(q.slot) ? q.slot : null, wide = q.wide === '1', dry = q.dry === '1', now = new Date()
  const blobs = await listAll(), due = []
  for (const b of blobs) { const rec = parsePath(b.pathname); if (!rec) continue; const s = dueSlot(rec, now, { slot, wide }); if (s) due.push({ b, rec, s }) }
  let sent = 0, gone = 0, failed = 0
  if (!dry) await Promise.all(due.map(async ({ b, rec, s }) => {
    try { const sub = await readSub(b.pathname); if (!sub) return
      await webpush.sendNotification(sub, JSON.stringify(message(rec, s, now)), { TTL: 3 * 3600, urgency: 'normal', topic: `sf-${s}` }); sent++ }
    catch (e) { if (e?.statusCode === 404 || e?.statusCode === 410) { gone++; try { await del(b.url) } catch {} } else failed++ }
  }))
  return res.status(200).json({ ok: true, total: blobs.length, due: due.length, sent, gone, failed, dry })
}
