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

## Daily notes (notifications)
- Messages: `src/notifyMessages.js`. Each note is **greeting** (`GREET`, with her name or "love") + **one kind line** (`LINES[phase or period-slot]`) + **check-in** (`CHECKINS`) + **invite** (`INVITES.relief` on period days, `INVITES.cycle` otherwise).
- Pools: `period-morning`, `period-afternoon`, `period-evening`, `follicular`, `ovulation`, `luteal`, `pre` (1–2 days before the predicted period). Keep at least 7 lines per pool, under 70 characters, warm, and free of medical claims. Rotation is by calendar day, so consecutive days never repeat.
- Logic: `src/notify.js` (`phaseOn`, `compose`, `plan`), tested by `tests/notify.test.mjs` (runs in `npm run build`).
- Tapping a note opens Care → Relief on period days, or Cycle otherwise.
- Native: scheduled for the next 21 days (ids 2000+) and rescheduled whenever logs, name or settings change. Web: best effort (shown when Softflow is opened, or while it's open); true web push would need a server.

## Translations
All text above is written in English in the code and translated in `src/locales/fr.js` and `src/locales/es.js`. When you edit or add an English string, add the French and Spanish versions too, or `npm run build` will stop and list them. See [I18N.md](I18N.md).
