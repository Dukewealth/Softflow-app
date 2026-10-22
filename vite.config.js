import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'fs'
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))
export default defineConfig({
  define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version) },
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icon-192.png','icon-512.png','apple-touch-icon.png','apple-touch-icon-precomposed.png','apple-touch-icon-v2.png','apple-touch-icon-v2-180.png','apple-touch-icon-v2-167.png','apple-touch-icon-v2-152.png','apple-touch-icon-v2-120.png','maskable-512.png','maskable-192.png','favicon-32.png'],
    manifest: {
      id: '/', name: 'Softflow — Cycle & Wellness', short_name: 'Softflow',
      description: 'Gentle menstrual, ovulation and reproductive wellness companion.',
      display: 'standalone', orientation: 'portrait', start_url: '/', scope: '/',
      theme_color: '#F5F3F8', background_color: '#F5F3F8',
      categories: ['health', 'lifestyle'],
      screenshots: ['pulse', 'rhythm', 'relief', 'haven', 'install'].map(n => ({ src: `screenshots/${n}.png`, sizes: '860x1864', type: 'image/png', form_factor: 'narrow', label: n })),
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,woff2}', 'icon-192.png', 'favicon-32.png', 'images/hero-women-800.webp'], globIgnores: ['**/splash-*.png', '**/screenshots/**', '**/*.map'], // app shell only: images, books and voice are cached as they are used
      importScripts: ['/sw-notify.js'], navigateFallback: null, skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true,
      runtimeCaching: [{ urlPattern: /\/(images|books)\/[\w.-]+\.(webp|avif|png|jpe?g)$/, handler: 'CacheFirst', options: { cacheName: 'images', expiration: { maxEntries: 200, maxAgeSeconds: 31536000 }, cacheableResponse: { statuses: [200] } } },
        { urlPattern: /\/voice\/(en|fr|es)\/[0-9a-f]{8}\.webm$/, handler: 'CacheFirst', options: { cacheName: 'voice', expiration: { maxEntries: 400 }, cacheableResponse: { statuses: [200] }, rangeRequests: true } },
        { urlPattern: /\/books\/[\w-]+\.json$/, handler: 'CacheFirst', options: { cacheName: 'books', cacheableResponse: { statuses: [200] } } },
        { urlPattern: ({ request }) => request.mode === 'navigate', handler: 'NetworkFirst',
        options: { cacheName: 'pages', networkTimeoutSeconds: 3, precacheFallback: { fallbackURL: '/index.html' }, cacheableResponse: { statuses: [200] } } },
        { urlPattern: /^https:\/\/(covers|archive)\.openlibrary\.org\/|^https:\/\/ia\d*\.us\.archive\.org\//, handler: 'CacheFirst',
        options: { cacheName: 'covers', cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 20, maxAgeSeconds: 2592000 } } },
        { urlPattern: /^https:\/\/images\.pexels\.com\//, handler: 'CacheFirst',
        options: { cacheName: 'pexels', cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 60, maxAgeSeconds: 2592000 } } },
        { urlPattern: /^https:\/\/images\.unsplash\.com\//, handler: 'CacheFirst',
        options: { cacheName: 'unsplash', cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 120, maxAgeSeconds: 2592000 } } },
        { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, handler: 'StaleWhileRevalidate', options: { cacheName: 'fonts' } }]
    }
  })]
})
