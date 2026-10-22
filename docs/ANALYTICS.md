# Anonymous usage analytics (PostHog)

Softflow can count how many people use it (DAU/WAU/MAU, retention, growth) **without** collecting any personal or health data. Code: `src/analytics.js`. Tests: `tests/analytics.test.mjs`. Local check of exactly what is sent: `node scripts/qa-analytics.mjs <url> [timezone] [consent 1|0]` (it intercepts requests; nothing leaves the machine).

## Turning it on
1. Create a PostHog **EU Cloud** project (https://eu.posthog.com). Copy the *Project API key* (starts with `phc_`; it is a public, write-only key).
2. In PostHog → Project settings:
   - **IP data capture: Discard client IP data → ON** (belt and braces; the app also strips `$ip`).
   - Autocapture, session replay, heatmaps, surveys: leave **off** (the app disables them too).
   - Data retention: as short as you need (e.g. 12 months).
3. In Vercel → Project `softflow` → Settings → Environment Variables (Production): `VITE_POSTHOG_KEY = phc_…`. Optional: `VITE_POSTHOG_HOST` (default `https://eu.i.posthog.com`; if you change it, the CSP picks it up at build time).
4. Redeploy (`scripts/deploy.sh`, then promote). Without the key the code is a no-op: nothing is loaded or sent.
5. Native builds read the same variable at build time: `VITE_POSTHOG_KEY="$POSTHOG_KEY" npm run build && npx cap sync android` (Android 1.0.6+ ships with it; Play Data safety is updated in `store/privacy-answers.md`). iOS: not yet; update the privacy manifest first (see SECURITY.md). Check: `node scripts/qa-posthog-apk.mjs` runs the APK's web assets with a stubbed Android bridge and confirms `platform=android`, a 200 from PostHog and a stable ID.

## What is sent
| Event | Properties | When |
|---|---|---|
| `app_open` | `platform` (web, pwa, android, ios), `language` (en/fr/es), `app_version` | once per launch |
| `$pageview` + `tab_viewed` | `tab` (pulse, rhythm, relief, haven, profile) | each tab shown |
| `onboarding_completed` | `language` | onboarding finished |
| `feature_used` | `feature` (`relief_guide_opened`, `breast_check_opened`, `lessons_opened`), `id` (guide id, e.g. `cramps`) | opening a guide or section |
| `plans_viewed` | – | Plans page opened |
| `signup_card_shown` / `signup_card_dismissed` | – | soft sign-up card |

Plus PostHog's standard device context (OS, browser, screen size, time zone, library version) and a random anonymous ID (`distinct_id`, in localStorage). Never: names, photos, dates, symptoms, flow, notes, temperatures, URLs, referrers, page titles or IP addresses. Any other event or property is dropped by an allow-list before sending.

Note: the relief guide id (e.g. `cramps`) says which *guide* was opened, not what she logged. If you'd rather not have even that, remove `id` from `EVENTS.feature_used`.

## Consent
- Switch: **Profile → Privacy & about → "Share anonymous usage"**, and on onboarding's last step ("Gentle nudges").
- Default: **off** in EU/EEA/UK (and nearby European) time zones, per GDPR/UK GDPR/ePrivacy; **on** elsewhere, with the note "never your name, dates or health data". Saved as `sf-analytics` = `1`/`0`.
- Turning it off calls `opt_out_capturing()`, resets and deletes the PostHog ID from localStorage.
- No cookies are set by analytics.

## Reading the numbers
All of these use **Product analytics → New insight**. Use the event `app_open` as "active".

- **DAU / WAU / MAU:** *Trends* → series `app_open`, aggregation **Unique users**, interval *Day*. Add the same series twice more with aggregation **Weekly active users** and **Monthly active users**. Chart: line, last 90 days.
- **Stickiness (DAU/MAU):** add a formula `A / C` on the chart above (A = DAU, C = MAU). 20%+ is healthy for a daily-use app.
- **Retention:** *Retention* → cohortizing event `app_open` (first time), returning event `app_open`, period *Week*, 8–12 periods. Read week 1 / week 4 / week 8.
- **Growth / new users:** *Trends* → `app_open`, aggregation Unique users, filter *"First time for user"* (or *Lifecycle* insight on `app_open` for new / returning / resurrecting / dormant).
- **Onboarding conversion:** *Funnels* → `app_open` → `onboarding_completed`.
- **Breakdowns:** by `platform`, `language`, `app_version`, or `$timezone` (rough region).
- **Feature use:** *Trends* → `feature_used`, breakdown `feature` (and `id` for which guides).

**Dashboard:** Dashboards → New → "Softflow growth", then *Add insight* for each of the above (DAU/WAU/MAU, stickiness, retention, new users, lifecycle, onboarding funnel, platform split). Pin it.

## Export for projections
- Any insight → **⋯ → Export → CSV** (e.g. daily DAU and weekly new users for the last 180 days).
- Or **SQL** (Product analytics → SQL insight), then export CSV:
  ```sql
  -- daily active users
  SELECT toDate(timestamp) AS day, count(DISTINCT distinct_id) AS dau
  FROM events WHERE event = 'app_open' AND timestamp > now() - INTERVAL 180 DAY
  GROUP BY day ORDER BY day
  -- weekly active users
  SELECT toStartOfWeek(timestamp) AS week, count(DISTINCT distinct_id) AS wau
  FROM events WHERE event = 'app_open' AND timestamp > now() - INTERVAL 180 DAY
  GROUP BY week ORDER BY week
  ```
- In a spreadsheet: fit week-over-week growth of WAU (e.g. `=GROWTH()` or a log-linear trend) and multiply by retention curves (week-N retention × new users per week) to project actives. Projections are only as good as the weeks of data you have; wait for 6–8 weeks before trusting a trend.

## Caveats
- Users in EU/UK who never switch it on aren't counted, so totals undercount Europe. Compare against store install numbers.
- Clearing browser data or reinstalling creates a new anonymous ID (counts as a new user).
- Ad blockers may block PostHog; numbers are a floor, not an exact count.
- Automated/headless browsers are ignored by PostHog.

## Dashboard script
`scripts/posthog/dashboard.mjs` creates the "Softflow growth" dashboard. It needs `POSTHOG_PERSONAL_KEY` (never print it) and `POSTHOG_PROJECT_ID` (Softflow's project: `315549`); it stops if the project id isn't set.
```bash
POSTHOG_PROJECT_ID=315549 node scripts/posthog/dashboard.mjs
```
