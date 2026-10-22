# Content guide

All content is plain JavaScript data or JSX text inside the components. Nothing comes from a server, so **edit the file, build, deploy**. Keep the warm voice and the medical-safety notes, and update `CREDITS.md` and Profile → "Medical note & credits" when you add a photo or source.

| Area | Where | What's in it |
|---|---|---|
| Home rituals and filters | `src/data.js` → `RITUALS`, `FILTERS` | title, tags (must match a filter `k`), minutes, tint, photo, benefit, "why" |
| Cycle phases ("seasons") | `src/data.js` → `PHASES` | name, season, days, colours, photo, hormones, how you may feel, Nourish/Move/Rest tips |
| Season tips in Haven | `src/components/HavenParts.jsx` → `SEASON` | energy, line, good-for list, "go easy on" |
| Ovulation signs | `src/cycle.jsx` → `SIGNS` | key, title, description, points (keys are stored in logs; don't rename them) |
| Ovulation Academy + badges | `src/components/OvulationJourney.jsx` → `LESSONS`, `BADGES` | 5 lessons, 8 badges; lesson photos in `data.js` → `LESSON_IMG` |
| Period symptoms (log sheet) | `src/components/LogSheets.jsx` → `PSYM`, `FLOWS` | stored by name in logs; add, but don't rename |
| Relief guides | `src/components/ReliefGuide.jsx` → `GUIDES` | one entry per symptom (Cramps, Lower back, Fatigue, Bloating, Headache, Low mood, Nausea, Tender breasts): photo, why, and steps `[id, title, text, minutes, artKey]` |
| Relief step drawings | `src/components/StepArt.jsx` → `ART` | small SVG illustrations referenced by `artKey` |
| "When to see a doctor" | `src/screens/Relief.jsx` | the gentle-signs list in the doctor sheet |
| Period lessons and myths | `src/components/PeriodEd.jsx` | 9 lessons (your body, what's normal, products, hygiene, food & iron, movement, sex, PMS vs PMDD, get checked) and the myths list |
| Body literacy carousel | `src/components/BodyLiteracy.jsx` | short body-positive cards |
| Breast self-check | `src/components/BreastExam.jsx` | 5 steps (Mirror Check, Arms Raised, Lying Down Palpation, Circular / Up-Down Pattern, Underarm & Nipple Check); drawings `public/images/bse-*.webp` |
| Mood check-in | `src/components/HavenParts.jsx` → `MOODS`, `TIPS`, `PHASE_NOTE` | six moods with two tips each |
| Breathing | `HavenParts.jsx` → `PATTERNS` | Calm (4 in / 6 out), Box (4-4-4-4); `[label, seconds]` steps |
| Affirmations, habits, energy plan, focus timer | `HavenParts.jsx` | default lists and the 15/25/45-minute options |
| Soundscapes | `src/components/HavenMedia.jsx` (tracks) + `src/audio.js` (sound generation) | Soft Rain, Ocean Breath, Warm Hum; generated live with WebAudio, so there are no audio files |
| Daily quotes | `src/quotes.js` | one per day (`todayIndex`) |
| Growth books | `src/components/BookData.js` → `BOOKS` | id, title, author, Open Library cover and link, why, summary and lessons written for Softflow (original wording, no quotes from the books) |
| Free classics | `BookData.js` → `CLASSICS` + `public/books/<id>.json` / `.webp` / `.epub` | As a Man Thinketh, Meditations, Self-Reliance, The Prophet; read in `Reader.jsx` (the `.epub` files are offered as downloads) |
| Onboarding | `src/components/Onboarding.jsx` | welcome, name, last period, reminders, done |
| Help & FAQ | `src/helpFaq.js` | groups of `[question, answer]`, shown at `/help`; keep `docs/USER_GUIDE.md` in step |
| Support, Terms | `src/screens/Legal.jsx` → `FAQ`, `TERMS` | `/support`, `/terms` |
| Privacy | `src/screens/Privacy.jsx` | `/privacy` |
| Support email | `src/components/brand.js` → `SUPPORT_EMAIL` | empty until the help inbox exists; then /support shows "Write to us" |
| Install steps | `src/components/InstallKit.jsx`, `src/screens/InstallPage.jsx` | iPhone and Android steps, QR |

## Adding a free book
1. Use a public-domain text (Standard Ebooks CC0 or Project Gutenberg).
2. Add `public/books/<id>.json` as an array of chapters `[{ "t": "Chapter title", "p": ["paragraph", …] }]` (the shape `Reader.jsx` checks), plus a cover `<id>.webp`.
3. Add an entry to `CLASSICS` in `BookData.js` with the same `id`.
4. Build. Covers are precached; chapter JSON is cached the first time she opens the book.

## Adding a photo
1. Pick an Unsplash or Pexels photo that isn't used yet. Add it to `ID` / `PX` in `data.js` and use `u()` / `px()`.
2. Write warm, descriptive alt text.
3. Credit the photographer in `CREDITS.md` (Pexels names also go in Profile → credits).
4. Run `node scripts-check-images.mjs`.

## Health content rules
- Base facts on the NHS, ACOG, WHO, Mayo Clinic or the FDA (the sources credited in-app).
- Keep "not medical advice" framing. Anything that might need care should point to a healthcare provider, and emergencies to local emergency services.
- Never present predictions as contraception.

## Daily check-ins (notifications)
- **Who and when:** everyone with the Android app gets three a day, every day: morning (08:00), afternoon (13:30), evening (19:30), local time. On by default (also for existing users), except anyone who had explicitly turned notes off or answered "Not now" (prefs v2 migration in `migratePrefs`). Profile → Daily check-ins turns each slot on/off and changes its time; "Period days only" stays as an option.
- **Source of truth:** `scripts/notify/pool.py` → run `python3 scripts/notify/pool.py` to regenerate `src/notifyMessages.js` and merge the French and Spanish lines into `src/locales/fr.js` / `es.js`. Never hand-edit `notifyMessages.js`.
- **Shape:** title = `GREET[slot]` with her name (or "love"); body = one line from `LINES[phase][slot]` + `CHECKINS[slot]` + `INVITES[route]`. Each line carries a route key: `relief`, `learn`, `breast`, `haven`, `grow`, `cycle`, `log` (see `ROUTES`; a tap opens that screen, e.g. `/?tab=relief&view=learn`, `/?tab=haven&section=grow`).
- **Pools:** 14 lines per phase (period, follicular, ovulation, luteal; the 1–2 "pre" days use luteal) per slot = 56 per slot, 168 in all. Each line nudges one kind act of body care (water, rest, movement, nourishment, breathing, sleep). Rotation is `dayNum % 14`, so a line never repeats within 14 days. Once a cycle (cycle day period+3, afternoon) the line is the monthly breast-check invite. With no period logged yet, notes rotate through phase-neutral care lines and invite her to log.
- **Tone rules (tested):** calm, no guilt, nothing alarming, no medical claims, no emoji; body ≤ 240 characters.
- **Scheduling:** `src/notify.js` (`plan`, `compose`, `phaseOn` via `src/predict.js`), `src/native.js` (`scheduleDailyNative`, ids 2000–2199). Android: 30 days ahead (90 notes); iOS: 18 days (54, under the 64-pending limit with the 3 cycle reminders). Rescheduled on app open, on resume, and whenever logs, name or settings change. Notes are inexact (`isExactNotification: false`, `allowWhileIdle`), so no exact-alarm permission is needed and Doze/battery savers may delay one by a few minutes.
- **Web:** a PWA can't schedule background local notifications; notes only show while Softflow is open, and Settings says daily check-ins need the Android app.
- Tests: `tests/notify.test.mjs` (3/day × 14 days, phase match, no repeats within 14 days, FR/ES coverage, migration).

## Welcome (congrats on downloading)
- Logic `src/welcome.js` (tested in `tests/welcome.test.mjs`), UI `src/welcomeClient.jsx`. Decided once at start-up: a fresh install is `new`; anyone with earlier data (onboarded, periods, prefs, profile, or a restored backup) is `legacy` and never gets it. State is saved in `sf-welcome`, so it can't fire twice.
- After onboarding (or on first open if there was none), Softflow asks for notification permission once. Android app + granted: one local notification (id 1990) ~90 s later, tap opens a starter lesson. Denied: the Home card instead. Web: always the Home card, plus the same text through `registration.showNotification` ~1 min later while open if permission is granted (`public/sw-notify.js` handles the tap).
- The daily check-in scheduler skips any slot within 30 minutes of the welcome note (`plan({ avoid })`).
- Text (playful, same in notification and card): "You did it, {name}!" / "Softflow is officially on your team. Your body called, it says thanks. Come say hi!" Card button: "Come say hi". No name yet: "superstar" (FR "championne", ES "campeona").

## Translations
All text above is written in English in the code and translated in `src/locales/fr.js` and `src/locales/es.js`. When you edit or add an English string, add the French and Spanish versions too, or `npm run build` will stop and list them. See [I18N.md](I18N.md).
