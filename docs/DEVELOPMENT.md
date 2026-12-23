# Development

## Requirements
- **Node.js 20.19+ or 22+** (Vite 7). On the shared box, Node 22 lives in `/opt/node22/bin`.
- npm (lockfile: `package-lock.json`).
- For native builds only: JDK 21 and the Android SDK (`ANDROID_HOME`, on the box `/home/box/android-sdk`). iOS builds need a Mac with Xcode, or the cloud builds in [RELEASE.md](RELEASE.md).
- For screenshots and audits: Playwright (`playwright-core` is in `node_modules`) plus a Chrome binary.

## Setup
```bash
git clone <repo> softflow && cd softflow
npm install
```

## Scripts (`package.json`)
| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload (http://localhost:5173) |
| `npm run build` | `vite build` to `dist/` (app, service worker, manifest), then `node scripts/security-headers.mjs` checks that `vercel.json` headers match the built `index.html` |
| `npm run preview` | Serves `dist/` on http://localhost:4173, the closest thing to production |

## Running locally
```bash
npm run dev                       # day-to-day work
npm run build && npm run preview  # test the real build, service worker and offline mode
```
Useful URLs: `/?tab=pulse|rhythm|relief|haven|profile`, `/install`, `/privacy`, `/support`, `/terms`, `/help`.

To skip the intro and onboarding while testing, set these in the browser console and reload:
```js
localStorage.setItem('sf-intro', '1'); localStorage.setItem('sf-onboarded', '1')
```
To start completely fresh, use Profile → Restore or start fresh → Delete all my data (or clear site data).

Notes:
- The Vite preview server does **not** send the `vercel.json` security headers. Test the CSP on a Vercel deployment.
- The service worker updates itself (`autoUpdate`). If an old version sticks during development, unregister it in DevTools → Application.

## Checks (run before every deploy)
1. **Build + header check:** `npm run build` must end with `Security headers OK`. If you changed an inline `<script>` in `index.html`, its CSP hash changes; regenerate with `node scripts/security-headers.mjs --write` and commit `vercel.json`.
2. **Image check:** `node scripts/check-images.mjs` must print `OK: no duplicates` (each Unsplash photo is used once).
3. **Accessibility:** Lighthouse accessibility must stay **100** on every tab, e.g.
   `npx lighthouse "http://localhost:4173/?tab=rhythm" --only-categories=accessibility --chrome-flags="--headless --no-sandbox"`
4. **No console errors** on any tab (load each `?tab=` in Chrome DevTools or a Playwright script and watch `console` / `pageerror`).
5. **Audit:** `npm audit --omit=dev` should report 0 vulnerabilities.
6. **Design check:** compare new UI side by side with Home (see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)).
7. **Mobile size:** test at 390×844. Each tab should stay within about 2.5 screens before opening anything.

The `scripts/qa/*.mjs` files (`shoot*.mjs`, `perf.mjs`, `obaudit.mjs`, …) are one-off Playwright scripts used for screenshots and audits; most expect `npm run preview` on port 4173.

## Native development
```bash
export PATH=/opt/node22/bin:$PATH ANDROID_HOME=/home/box/android-sdk
npm run build && npx cap sync      # copy dist/ and plugins into android/ and ios/
npx cap open android               # Android Studio (on a desktop)
```
Native-only code paths are guarded by `isNative` from `src/native.js`, so the same build runs in the browser.

## Conventions
- Warm, simple copy that speaks to her ("love", "gently"); no preset names.
- Reuse the Home components and tokens; no new one-off styles.
- Store anything new in localStorage under an `sf-` key, add it to the table in [ARCHITECTURE.md](ARCHITECTURE.md), and make sure restore validation in `components/Backup.jsx` accepts it.
- Never commit secrets: the keystore and its passwords live in `/home/box/secrets/` (outside the repo).
