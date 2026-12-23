# Softflow

A gentle, private cycle and wellness companion: period and ovulation tracking, relief guides, period education, a guided breast self-check and a calm "Haven". Built as a mobile-first PWA (React, Vite, Tailwind, framer-motion) and wrapped for Android and iOS with Capacitor. No account, no server: data stays on the device.

- Live: https://softflow-olive.vercel.app
- Android download: https://softflow-download.vercel.app
- Version: 1.0.16

## Quick start
```bash
npm install
npm run dev                         # http://localhost:5173
npm run build && npm run preview    # production build on http://localhost:4173
```

`npm run build` runs the Node test suite and the translation check before building, then pre-renders the SEO pages and writes the security headers.

## Documentation
| Doc | For |
|---|---|
| [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | Users: getting started, installing, every screen, privacy, backups, FAQ |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, folders, components per screen, data model and `sf-` keys, PWA, Capacitor plugins |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Setup, scripts, running locally, checks |
| [docs/RELEASE.md](docs/RELEASE.md) | Version bump, Vercel deploy, GitHub push, Android build and signing, download site, iOS via Codemagic / GitHub Actions |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Tokens, components and image rules from Home |
| [docs/CONTENT.md](docs/CONTENT.md) | Where the education, relief, Haven and book content lives and how to edit it |
| [docs/I18N.md](docs/I18N.md) | Languages: English, French, Spanish; how translations work, checks, adding a language, RTL notes |
| [docs/SEO.md](docs/SEO.md) | SEO & AEO: pre-rendered /learn pages, sitemap, robots, llms.txt, JSON-LD, IndexNow, and the Search Console / Bing steps |
| [docs/PRICING.md](docs/PRICING.md) | Plans, local prices, billing (RevenueCat/Paystack), device trial marker, and what to set up |
| [docs/ACCOUNTS.md](docs/ACCOUNTS.md) | The soft sign-up card rules and the Supabase accounts setup |
| [docs/ANALYTICS.md](docs/ANALYTICS.md) | Optional anonymous usage analytics (PostHog EU): what is sent, consent, DAU/MAU/retention dashboards, CSV export |
| [SECURITY.md](SECURITY.md) | Security headers, input validation, Android/iOS hardening, reporting |
| [CREDITS.md](CREDITS.md) | Photo, illustration and book credits |
| [store/README_STORES.md](store/README_STORES.md) | App Store and Google Play submission checklist |

## Repository layout
- `src/`, `api/`, `public/`: app code, serverless functions, and static assets
- `android/`, `ios/`, `resources/`: Capacitor native projects and app icons/splash sources
- `scripts/`: build, i18n, SEO, push, and voice scripts
- `scripts/qa/`: one-off Playwright scripts for screenshots and audits (run from the repository root; most expect `npm run preview` on port 4173)
- `tests/`: Node test suite
- `store/`: store listing assets and submission checklist
