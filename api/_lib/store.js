// Subscription storage: private Vercel Blob store (softflow-push). One small JSON per device.
import { put, list, del, get } from '@vercel/blob'
import { pathOf } from './push.js'
export async function listAll(prefix = 'subs/') { const out = []; let cursor; do { const r = await list({ prefix, cursor, limit: 1000 }); out.push(...r.blobs); cursor = r.hasMore ? r.cursor : null } while (cursor); return out }
export async function removeId(id) { const b = await listAll(`subs/${id}/`); if (b.length) await del(b.map(x => x.url)); return b.length }
export async function save(rec) { const p = pathOf(rec), old = (await listAll(`subs/${rec.id}/`)).filter(b => b.pathname !== p)
  await put(p, JSON.stringify({ sub: rec.sub, created: new Date().toISOString().slice(0, 10) }), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true })
  if (old.length) await del(old.map(x => x.url)) }
export async function readSub(pathname) { const r = await get(pathname, { access: 'private' }); if (!r || r.statusCode !== 200) return null; const t = await new Response(r.stream).text(); return JSON.parse(t).sub }
