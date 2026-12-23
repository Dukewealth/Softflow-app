# Architecture

Softflow is a mobile-first cycle and wellness app. It is a single-page **React** app, shipped three ways from one codebase:

- **Web / PWA** at https://softflow-olive.vercel.app (installable, works offline).
- **Android** app (Capacitor 8 wrapper, `app.softflow.cycle`, minSdk 24 / Android 7.0, targetSdk 36).
- **iOS** app (Capacitor 8 wrapper, built in the cloud; see [RELEASE.md](RELEASE.md)).

There is **no backend and no account**; optional anonymous usage counts go to PostHog only with consent (see [ANALYTICS.md](ANALYTICS.md)). Everything a user logs lives in the browser's / web view's `localStorage` on her device. See [SECURITY.md](../SECURITY.md).

## Stack

| Layer | What | Notes |
|---|---|---|
| UI | React 18, JSX | `src/main.jsx` mounts `<App/>` |
| Styling | Tailwind CSS 3 + `src/index.css` | tokens in `tailwind.config.js`, see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |
| Motion | framer-motion 11 | shared `stagger` / `rise` variants in `src/components/ui.jsx` |
| Icons | lucide-react | |
| Build | Vite 7 + @vitejs/plugin-react 5 | `npm run build` also checks security headers |
| PWA | vite-plugin-pwa 1.3 (Workbox) | config in `vite.config.js` |
| Native | Capacitor 8 (`android/`, `ios/`) | `capacitor.config.json`, bridge in `src/native.js` |
| Other | `qrcode` (install QR), `dompurify` (sanitises that SVG) | |
| Hosting | Vercel (static) | headers + SPA rewrite in `vercel.json` |

Fonts: Plus Jakarta Sans (UI) and Fraunces (serif accents) from Google Fonts, with metric-matched local fallbacks declared in `src/index.css`.

## Folder structure

```
softflow/
├─ index.html                 boot splash (pre-React), font links, two small inline scripts (hashed in the CSP)
├─ src/
│  ├─ main.jsx                React entry
│  ├─ App.jsx                 tab shell, routing, lazy tab mounting, document titles
│  ├─ predict.js              prediction engine: the single source of truth (pure, tested; docs/PREDICTIONS.md)
│  ├─ cycle.jsx               cycle data store (React context), calendar marks over predict.js, reminders
│  ├─ data.js                 image URLs (Unsplash/Pexels), rituals, Home filters, the four PHASES
│  ├─ quotes.js               daily quotes
│  ├─ helpFaq.js              in-app Help & FAQ content (/help)
│  ├─ avatar.jsx              her profile photo (pick, validate, re-encode, store)
│  ├─ audio.js                WebAudio-generated soundscapes (no audio files)
│  ├─ install.js              PWA install prompt capture
│  ├─ native.js               Capacitor bridge (all plugins lazy-imported; web fallbacks)
│  ├─ index.css               base styles, .glass, safe-area padding, font fallbacks
│  ├─ screens/                one file per tab or page
│  └─ components/             shared UI and feature blocks
├─ public/                    icons, splash images, images/ (exam drawings, cycle diagram), books/ (free classics)
├─ scripts/security-headers.mjs   builds the CSP and writes/checks vercel.json headers
├─ scripts/check-images.mjs   fails if an Unsplash photo is used twice
├─ android/  ios/             Capacitor native projects
├─ codemagic.yaml             iOS cloud build (Codemagic)
├─ store/                     store listing copy, privacy answers, screenshots, store/ci/ios.yml (GitHub Actions iOS workflow)
├─ resources/                 icon and splash sources
├─ docs/                      this documentation
└─ scripts/qa/*.mjs           one-off Playwright screenshot / audit scripts used during development
```

## Navigation and routing

`App.jsx` holds the tab state; there is no router library.

- **Bottom nav** (`components/Nav.jsx`): Home (`pulse`), Cycle (`rhythm`), Care (`relief`), Haven (`haven`), Me (`profile`, shows her photo).
- **Deep links:** `/?tab=pulse|rhythm|relief|haven|profile`, and `/profile` redirects to the Profile tab.
- **Pages** (shown instead of the tabs): `/install`, `/privacy`, `/support`, `/terms`, `/help`. Anything else shows a friendly "This page drifted away" card.
- Tabs mount on first visit and then stay mounted (hidden), so each keeps its scroll position and state.
- `vercel.json` rewrites every extension-less path to `/index.html`.
- First run shows `components/Intro.jsx` (logo animation) and then `components/Onboarding.jsx` (welcome, name, last period, reminders, done).

## Components per screen

### Home: `screens/Pulse.jsx`
- Greeting header with her `Avatar` (opens Profile) and a notifications bell.
- **Today for you:** `StatTile`s for water glasses (tap to add), the cycle ring / temperature hint, and days until her period.
- `LogActions` ("Log period", "Log ovulation"), the week strip (`WeekStrip`).
- **Rituals for today:** filter `Chip`s (All, Ease, Rest, Hydrate from `FILTERS`) over `PhotoCard`s from `RITUALS`.
- Daily check-in sheet: heart, energy and bleeding today.
- `InstallCard` (web only) and `BackupNudge` ("Keep your logs safe").

### Cycle: `screens/Rhythm.jsx`
- `Segmented` tabs: **Calendar** (`CycleCalendarCard`, `components/Calendar.jsx`), **Seasons** (the four `PHASES` as inner winter / spring / summer / autumn), **Fertile** (fertile window and ovulation signs, `SIGNS` in `cycle.jsx`), **Journey** (`JourneyPanel` from `components/OvulationJourney.jsx`).
- **Learn & look back:** `EntryCard`s that open `SoftSheet`s: Ovulation Academy (`AcademyCards`, 5 lessons), History & logs (`LogsList`), and the badge shelf (`BadgeGrid`, 8 badges, also opened from the 🌸 pill in the header).
- Log sheets for periods and ovulation live in `components/LogSheets.jsx` and are rendered once by `CycleSheets` in `App.jsx`.

### Care: `screens/Relief.jsx`
- `Segmented`: **Relief**, **Learn**, **Breast check**.
- Relief: "How are you feeling?" symptom chips → `components/ReliefGuide.jsx` step-by-step guides (Cramps, Lower back, Fatigue, Bloating, Headache, Low mood, Nausea, Tender breasts) with `StepArt.jsx` illustrations; "When to see a doctor" sheet.
- Learn: `components/PeriodEd.jsx` (9 period lessons, myths with "See all") and `components/BodyLiteracy.jsx` (carousel).
- Breast check: `components/BreastExam.jsx` (5 guided steps with NCI drawings in `public/images/bse-*.webp`).

### Haven: `screens/Haven.jsx`
- Mood check-in (`MoodCheck`), season-aware tips (`useSeason`).
- **Calm** `Segmented`: Breathe (`Breathe`: Calm 4-6 or Box 4-4-4-4, six rounds), Sounds (`VinylPlayer` in `HavenMedia.jsx`: Soft Rain, Ocean Breath, Warm Hum, generated by `audio.js`), Affirmations (`Affirmations`).
- **Your day:** `FocusSection` disclosure "Habits, plan & focus" (`Habits`, `EnergyPlan`, `FocusTimer` with 15/25/45 min), `QuoteCard`, and `GrowBooks` (`components/Books.jsx`) with the in-app `Reader`.

### Profile: `screens/Profile.jsx`
- Name and photo (`AvatarPicker`), Your cycle (cycle and period length steppers), Reminders (breast check, period coming, fertile window).
- Your data: `BackupData`, and the "Restore or start fresh" disclosure (`RestoreData`, `DeleteData`).
- Privacy & about: links to `/privacy`, `/help`, `/support`, install/share, and "Medical note & credits". Shows the version from `package.json`.

### Pages
`screens/InstallPage.jsx` (/install, QR + per-platform steps), `screens/Privacy.jsx`, `screens/Legal.jsx` (`Support`, `Terms`, `Help`).

## Data model

### Cycle store (`src/cycle.jsx`)
`CycleProvider` keeps one object in React state and writes it to `localStorage['sf-cycle']` on every change:

```js
{
  periods:    [{ id, start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' | null, flow: 'Spotting'|'Light'|'Medium'|'Heavy',
                 symptoms: ['Cramps', 'Back ache', 'Bloating', 'Headache', 'Tender breasts', 'Tired', 'Moody', 'Cravings'], note }],
  ovulations: [{ id, date: 'YYYY-MM-DD', signs: ['mucus'|'twinge'|'bbt'|'lh'|'libido'], temp?, note }],
  signs:      { 'YYYY-MM-DD': ['mucus', ...] }   // day-by-day sign log, kept in sync with ovulations
}
```

- Dates are **local** date keys (`keyOf`), never UTC.
- `normalize()` repairs any loaded or restored object (missing arrays, bad dates, missing ids), so one bad entry can't blank a screen.
- `src/predict.js` `predict()` is the **single source of truth** for every estimate: recency-weighted robust cycle length (outliers <15 / >60 days or >2.5 robust SDs dropped), a likely window for the next start, confidence (`low`/`medium`/`high`), ovulation counted back from the next period by her luteal length (13 days by default, learned from LH / BBT 3-over-6 / peak-mucus logs), a 6-day fertile window widened by uncertainty, an irregular-cycle flag, and her own period length. `phaseIndex()` gives the phase boundaries used by Rhythm, Home, Haven, Account and the notifier (`notify.js` `phaseOn`). Method, citations and backtest: `docs/PREDICTIONS.md`.
- `computeCycle()` in `cycle.jsx` is a thin adapter that adds calendar marks (logged bleeds, 3 predicted cycles, fertile and ovulation days) and `infoFor(day)`. The Cycle screen shows it in `components/PredictionCard.jsx`.
- Tests: `tests/predict.test.mjs` (known answers, DST, leap years, open-ended periods, overlaps, signals). Backtest: `node scripts/predict/backtest.mjs` (old model kept in `scripts/predict/legacy.mjs`).
- With no periods logged, the app shows a gentle **sample** cycle (`c.sample`) and schedules no reminders.

Profile settings are saved to `sf-profile` (`{ name, cycleLen, periodLen }`) and the three reminder flags to their own keys.

### localStorage keys
All keys start with `sf-`. Backups only include keys matching `^sf-[a-z0-9-]{1,40}$`.

| Key | Written by | Contents |
|---|---|---|
| `sf-cycle` | cycle.jsx | periods, ovulations, signs (above) |
| `sf-lang` | i18n.js | chosen language (`en`, `fr`, `es`); plain string, not in backups (see [I18N.md](I18N.md)) |
| `sf-notify` | notifyClient.jsx | daily notes settings: on, quiet (period days only), times |
| `sf-ov-logs` | (legacy) | old sign logger, migrated into `sf-cycle` on load |
| `sf-profile` | cycle.jsx | name, cycleLen, periodLen |
| `sf-name-set` | Onboarding / Profile | `1` once she has chosen her own name |
| `sf-reminder` | cycle.jsx | breast-check reminder on (`1`/`0`) |
| `sf-period-reminder` | cycle.jsx | period-coming reminder |
| `sf-ov-reminder` | cycle.jsx | fertile-window reminder |
| `sf-period-notified` | cycle.jsx | date key of the last web period notification (no repeats) |
| `sf-avatar` | avatar.jsx | profile photo as a JPEG data URL (≤ ~400 KB) |
| `sf-onboarded` | Onboarding | onboarding finished |
| `sf-intro` | Intro | intro animation seen |
| `sf-day` | Pulse | ids of the rituals she added |
| `sf-badges` | OvulationJourney | badges and lessons earned |
| `sf-exam-done` | BreastExam | self-exam steps ticked |
| `sf-relief-done` | ReliefGuide | relief steps ticked, per symptom |

`sf-doctor` and `sf-store` are window **event** names (open the doctor sheet; sync `useStore`), not storage keys.

| Key | Written by | Contents |
|---|---|---|
| `sf-mood` | HavenParts | mood check-ins |
| `sf-affirm` | HavenParts | her own affirmations |
| `sf-plan` | HavenParts | energy plan tasks |
| `sf-focus` | HavenParts | focus timer stats |
| `sf-habits` | HavenParts | habit ticks (last 7 days) |
| `sf-read`, `sf-reader` | Books / Reader | reading progress and reader settings |
| `sf-booklist` | Books | her reading list |
| `sf-list` | Books | (legacy reading list, accepted by restore) |
| `sf-backup-at` | Backup | time of the last backup |
| `sf-nudge-off` | Backup | backup nudge dismissed |
| `sf-install-dismissed`, `sf-install-card`, `sf-installed`, `sf-bip` | Install / InstallKit / install.js | install prompt state |

Haven components share a tiny `useStore(key, default)` hook that saves to localStorage and broadcasts an `sf-store` window event so two components using the same key stay in sync.

### Backup format
`makeBackup()` in `components/Backup.jsx` writes a JSON file of all `sf-` keys. Restore validates first (≤ 5 MB, `.json`, key pattern, value length caps, avatar must be a `data:image/(jpeg|png|webp)` URL, `sf-cycle` normalised), shows a summary, then **Merge** or **Replace**. `DeleteData.jsx` removes the listed keys.

## PWA and service worker
Configured in `vite.config.js` (`registerType: 'autoUpdate'`, `skipWaiting`, `clientsClaim`).

- **Precache:** JS, CSS, HTML, SVG, woff2, root PNG icons, `images/*.webp`, `books/*.webp` (splash PNGs and screenshots are excluded).
- **Runtime caching:**
  - `books/*.json` → CacheFirst (`books`)
  - navigations → NetworkFirst, 3 s timeout, falls back to the precached `index.html` (`pages`)
  - Open Library / archive.org covers → CacheFirst, 20 entries, 30 days (`covers`)
  - Pexels → CacheFirst, 60 entries, 30 days; Unsplash → CacheFirst, 120 entries, 30 days
  - Google Fonts → StaleWhileRevalidate
- Manifest: name "Softflow — Cycle & Wellness", standalone, portrait, theme `#F5F3F8`, icons incl. maskable, store-style screenshots.
- `index.html` contains a pre-React boot frame (removed in `App.jsx`) and iOS splash images (`public/splash-v2-*.png`).

## Capacitor plugins
All are imported lazily from `src/native.js`; every helper falls back to web behaviour in a browser.

| Plugin | Used for |
|---|---|
| @capacitor/app | Android back button (history back, or minimise at the root) |
| @capacitor/browser | external links open in an in-app browser, never inside the app's web view |
| @capacitor/status-bar | light status bar, overlays the web view on Android |
| @capacitor/splash-screen | hidden as soon as React mounts (`hideSplash`) |
| @capacitor/haptics | light taps on primary buttons, toggles and chips; success on completion |
| @capacitor/local-notifications | real scheduled reminders: ids 101 period (2 days before, 9:00), 102 fertile window (5 days before ovulation, 9:00), 103 breast self-check (after the period, 10:00) |
| @capacitor/share | share Softflow, and hand the backup file to the system share sheet |
| @capacitor/filesystem | write the backup file to the cache folder before sharing |
| @capacitor/keyboard | native resize so inputs stay visible |

On the web, reminders use the Notification API and only fire while Softflow is open or installed.

## Native project notes
- Android: `allowBackup=false`, data-extraction rules, cleartext traffic off (`network_security_config.xml`), R8 + resource shrinking in release with keep rules in `proguard-rules.pro`.
- iOS: App Transport Security on (no exceptions), `MARKETING_VERSION` kept in step with `package.json`.


## Plans, accounts and the device marker (Phase B)
- `src/flags.js`: `plansVisible`, `payments` and `auth` flags (env `VITE_PLANS`, `VITE_PAYMENTS`, `VITE_AUTH`). Payments and auth are off by default.
- `src/pricing.js`: local prices, country detection and plan features. `src/billing.js` holds RevenueCat (native) and Paystack (web); `src/auth.js` holds Supabase. The SDKs load only when their flag is on.
- `src/softGate.js` (rules) plus `src/components/Account.jsx` (sign-up sheet, account sheet). `src/trialMarker.js` is the device marker.
- New localStorage keys: `sf-gate` (first, sessions, last, shown, dismissed), `sf-trial-marker` (first-run time, trial time, Android device hash), `sf-plan` (when payments are on), `sf-signed-in`. IndexedDB database `softflow-marker`. sessionStorage: `sf-session`, `sf-gate-seen`.
- See [PRICING.md](PRICING.md) and [ACCOUNTS.md](ACCOUNTS.md).
