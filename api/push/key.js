import { headers } from '../_lib/push.js'
// public VAPID key for the browser's pushManager.subscribe (public by design)
export default function handler(req, res) { headers(res); res.setHeader('Cache-Control', 'public, max-age=3600'); const k = (process.env.VAPID_PUBLIC_KEY || '').trim(); if (!k) return res.status(503).json({ error: 'off' }); res.status(200).json({ key: k }) }
