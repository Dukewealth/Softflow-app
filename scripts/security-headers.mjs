// Builds the security headers for vercel.json from the built index.html.
// Inline scripts are allowed only by their exact sha256 hash, so `npm run build` fails if they drift.
//   node scripts/security-headers.mjs          check (used by npm run build)
//   node scripts/security-headers.mjs --write  update vercel.json
import fs from 'fs'
import crypto from 'crypto'
const html = fs.readFileSync('dist/index.html', 'utf8')
const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`)
const IMG = ['https://images.unsplash.com', 'https://images.pexels.com', 'https://covers.openlibrary.org', 'https://archive.org', 'https://*.archive.org']
// Anonymous usage analytics (src/analytics.js): PostHog EU by default, or VITE_POSTHOG_HOST
const PH = (process.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com').replace(/\/+$/, '')
const PH_ASSETS = PH.replace(/^https:\/\/(\w+)\.i\.posthog\.com$/, 'https://$1-assets.i.posthog.com') // remote config (JSON); no scripts are loaded from it
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // React/framer-motion set style attributes
  `img-src 'self' data: blob: ${IMG.join(' ')}`,
  "font-src 'self' https://fonts.gstatic.com",
  `connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com ${IMG.join(' ')} ${PH}${PH_ASSETS !== PH ? ' ' + PH_ASSETS : ''}`, // SW caches the image hosts; PH = analytics endpoint
  "media-src 'self' blob:", "worker-src 'self'", "manifest-src 'self'",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-src 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests',
].join('; ')
export const SECURITY = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
]
const v = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
const rest = (v.headers || []).filter(h => h.source !== '/(.*)')
const want = { ...v, headers: [{ source: '/(.*)', headers: SECURITY }, ...rest] }
if (process.argv.includes('--write')) { fs.writeFileSync('vercel.json', JSON.stringify(want, null, 2) + '\n'); console.log('vercel.json security headers updated') }
else if (JSON.stringify(want) !== JSON.stringify(v)) { console.error('Security headers are out of date (inline script hash changed?). Run: node scripts/security-headers.mjs --write'); process.exit(1) }
else console.log('Security headers OK')
