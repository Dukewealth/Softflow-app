# Design system

Everything in Softflow follows the **Home** screen (`src/screens/Pulse.jsx`). The shared pieces live in `src/components/ui.jsx`, `src/index.css` and `tailwind.config.js`. **Rule: reuse these; don't add new one-off styles.** Compare every new screen side by side with Home before shipping.

## Tokens

### Colours (`tailwind.config.js`)
| Token | Hex | Use |
|---|---|---|
| `plum` | `#2A2438` | headings, primary text |
| `muted` | `#5B5669` | body and secondary text (AA contrast on glass) |
| `amethyst` | `#6633D1` | primary buttons, active chips, nav pill, links, icons |
| `base` | `#F5F3F8` | app background, theme colour |
| `lav` | `#E9E3F7` | soft surfaces |
| `sage` | `#E2F5EA` | soft surfaces |
| `blush` | `#FBE4EE` | soft surfaces |

### Tints (`TINT` in ui.jsx), for IconMarks, StatTiles and PhotoCards
`lav #E4D8FF` · `pink #F5CFF0` · `sage #D7F2E1` · `sand #FDF1DC`. Cycle phases have their own colours in `PHASES` (`data.js`), and the cycle ring uses pink `#F4A6C0`, lilac `#C4B5FD`, green `#86D8A8` and amber `#F7CF8A`.

### Surface
`.glass` (index.css): white at 68 %, 1 px white edge, inner highlight and a soft violet shadow. Background: `Blobs` (four blurred pastel circles behind everything).

### Radii
Card `rounded-3xl` (24 px) · PhotoCard 28 px · hero 32 px · buttons, chips and pills `rounded-full` · small tiles `rounded-2xl`.

### Type
Plus Jakarta Sans for everything; Fraunces only for serif accents (quotes).

| Role | Style |
|---|---|
| Page title (h1) | 28 px, extrabold, `text-plum`, tight tracking |
| Section (h2, `SectionHeader`) | 20 px, extrabold, 32 px top margin |
| Card title | 16 px extrabold (PhotoCard) / 14 px bold (rows) |
| Body | 12–13 px `text-muted`, relaxed leading |
| Meta / tags | 10–11 px |

### Layout and touch
- Max width 430 px, 16 px side padding, safe-area padding (`.safe`) plus room for the floating nav.
- Minimum touch target 44 px (buttons are 44–48 px; primary buttons 48 px tall).
- Lists: `flex flex-col gap-2.5`. Carousels: horizontal scroll with `snap-start` and `.no-scrollbar`, bleeding to the screen edge (`-mx-4 px-4`).

### Motion (framer-motion)
- `stagger` on a screen or list container, `rise` on each child (spring 260/26, 18 px up). Every `Card` uses `rise`, so it must sit inside a `stagger` parent (`Pane` already includes one).
- Taps: `whileTap` scale .94–.98; `press` for tiles.
- Shared layout pills: `layoutId` for the active chip, nav pill and week day.
- Respect `useReducedMotion()` for anything that moves continuously (breathing circle, intro).

## Components (`src/components/ui.jsx`)
| Component | What it is | Where on Home |
|---|---|---|
| `Card` | glass, 24 px radius, `rise` | most blocks |
| `SectionHeader` | h2 with optional sub, action or right slot | "Today for you", "Rituals for today" |
| `Chip` | 44 px pill; active = amethyst with a shared `layoutId` | ritual filters |
| `Segmented` | a row of `Chip`s as an accessible tablist (arrow keys, auto-scroll) | used for Cycle / Care / Haven tabs |
| `Pane` | tab panel with cross-fade + stagger | under each `Segmented` |
| `PhotoCard` | tinted card with a 140 px photo, `Tag`, title, `Clock` meta | ritual cards |
| `StatTile` | tinted Card with a small visual, value and label | "Today for you" tiles |
| `IconMark` | 48 px tinted rounded square holding a lucide icon | rows, help items |
| `EntryCard` | IconMark + title/sub + amethyst arrow; opens a sheet | Learn & look back |
| `Disclosure` | Card with a chevron that expands content | Profile, Help, focus section |
| `MoreButton` | glass "See all / Show less" pill | myths list |
| `PrimaryButton` | 48 px amethyst pill with violet shadow | main actions |
| `ArrowBtn` | 44 px round arrow (solid or glass) | card corners |
| `Tag`, `Clock` | small white label, minutes meta | on photos and cards |
| `OptionPill` | selectable pill inside forms | log sheets, check-in |
| `WeekStrip`, `CycleRing`, `DropFill`, `Spark` | custom visuals | Home |
| `LazyMount` | mounts children only near the viewport | long tabs |

Sheets: `components/SoftSheet.jsx` (portal, Escape closes, "Done" button) for content sheets; `Sheet` in `LogSheets.jsx` for forms. Bottom nav: `components/Nav.jsx`.

## Image rules
- **Sources:** Unsplash (`u()` / `ID` in `data.js`, max width 600, q70) and Pexels (`px()` / `PX`, compressed, `w=600`). Medical drawings are local `.webp` in `public/images/`. Book covers come from Open Library.
- **Each Unsplash photo is used once.** `node scripts/check-images.mjs` fails the build check on duplicates.
- **Every photo is credited** in `CREDITS.md` and in Profile → Medical note & credits. Use only Unsplash License, Pexels License, public-domain or CC images with attribution.
- **Alt text:** describe the photo warmly and briefly ("Woman breathing peacefully outdoors with her eyes closed"); decorative images use `alt=""`.
- `loading="lazy"` and `decoding="async"` on images below the fold; PhotoCard images crop `object-cover` at `50% 25%` so faces stay in frame.
- Photos show real, diverse women in calm, everyday moments. Nothing clinical or graphic, except the line drawings in the breast check.
- A new image host must also be added to the CSP `img-src` in `scripts/security-headers.mjs` and, if it should work offline, to Workbox `runtimeCaching` in `vite.config.js`.

## Voice
Warm, simple and kind. Talk to her ("you", "love", "gently"). No preset names, no scare words; health notes always point to a healthcare provider.

## Accessibility
Lighthouse accessibility stays at **100**: visible labels match accessible names, tabs use `role="tablist"`/`tab`/`tabpanel`, disclosures use `aria-expanded`, and the muted text keeps AA contrast on glass.

## Responsive breakpoints (added in 1.0.3)
Phone (<600px) is the reference layout and must not change.
- `tab` = 600px: app column widens to 720px, card lists become 2-column grids, carousels show 2 cards, hero images get taller.
- `wide` = 900px: column up to 960px, carousels/shelves show 3–4 cards.
- The floating navbar stays centred at its phone width; background blobs fill the viewport.
Defined in `tailwind.config.js` (`theme.extend.screens`). Use only these two prefixes; no other ad-hoc media queries.


## Static /learn pages (SEO)
The pre-rendered pages (`scripts/seo/prerender.mjs`) can't load the React components, so they use a small CSS block built from the same tokens: base `#F5F3F8` with the lav/blush/sage background blobs, plum text, muted secondary text, amethyst links and the pill primary button, Fraunces for the H1 and Plus Jakarta Sans for everything else, cards as white/72 glass with a 24px radius (rounded-3xl), and the language switcher as Chip-style pills (active = amethyst). Extension: none beyond reusing the tokens. If you change a token in `tailwind.config.js`, update the `CSS` constant there too.


## Phase B extensions (plans, account, soft gate)
- **`SecondaryButton`** (new, `src/components/ui.jsx`): same height, radius and type as `PrimaryButton`, white/80 glass with a white border, in plum. Use it for the quieter choice ("Maybe later", "Close", "Continue with Google"). Never two primary buttons side by side.
- **Plan card** (`src/screens/Plans.jsx`): a `Card` with `IconMark` + title + optional `Tag`, the price in 26px extra-bold plum, a feature list with the sage-green check, and a full-width Primary/Secondary button. 1 column on phones, 3 columns from `tab`.
- **Monthly/Yearly switch**: the existing `Segmented` control.
- **Notes**: the "Coming soon" and "Accounts are coming soon" notes reuse the sand note style from the medical note in Profile.
- **Sheets**: the soft sign-up card and the account sheet use the shared `Sheet` chrome (as the log sheets do), with `IconMark` benefit rows.
- **Screens**: the Plans page uses the same header pattern as the Privacy/Help pages ("← Back to Softflow", 28px title, muted sub).
No new colours, type sizes or spacing values.


## Card heights and card actions (tablet fix, Oct 2026)
- **`PhotoCard fixed`**: cards in a carousel or grid share one height, `PHOTO_CARD_H` = 272px on phones and 302px from `tab`. The height grows by the same 30px as the photo (140 → 170px), so the body text and the action keep their space. Don't set heights on a PhotoCard by hand.
- **`CardAction`**: the 40px pill toggle at the foot of a card (icon dot + label, white/90 → amethyst when on), pinned with `mt-auto` and never shrinking. Used by Home → Rituals ("Add to my day" / "In my day").

## Voice guidance (1.0.10)
- One helper, `src/voice.js`: `speak(text)`, `stop()`, `useVoiceOn()`. Device TTS only (Android: `@capacitor-community/text-to-speech`; web/PWA: Web Speech API). App language (en-US/fr-FR/es-ES), calm rate (~0.85–0.88), female voice preferred when the device lists one. No TTS → silent, nothing breaks.
- `VoiceToggle` (ui.jsx): frosted pill, `Volume2`/`VolumeX`, "Voice on/off", `aria-pressed`. One shared setting (`localStorage['sf-voice']`, default on) for every guide.
- `ListenButton` (ui.jsx): frosted pill "Listen"/"Stop" for cards without a timer (Learn lessons, Breast check steps, Body literacy facts). Hidden when voice is off.
- Relief guides speak the shown step (title + instruction) while the session or single-step timer runs; voice stops on pause, reset, manual step change, symptom switch, leaving the section or tab, and page hide.

## Step illustrations framing (1.0.10)
- `StepArt` fits its viewBox to the drawing's own bounds (aspect clamped 4:3–2:1), so the figure fills and centres the stage. The stage child is `absolute inset-0` with padding (top room for the step Tag) so the SVG never overflows the card at phone, tablet or wide.

## Language button (1.0.10)
- `LanguageButton` (ui.jsx) lives in the Home header next to Notifications: 48px frosted `glass` round button, lucide `Languages` glyph, current code as a tiny amethyst badge. Opens a frosted popover (`role="menu"`, `menuitemradio`, 44px rows, native names, check on current). Esc / outside tap closes; choosing fades the page and reloads in that language (saved in `sf-lang`). Replaces the Profile language chips.

## Home hero
- Real photo (Pexels 9167344), `srcSet` 800/1600, `object-[50%_22%]` keeps all three faces in the right-hand 46% slot at phone and tablet.

## Segmented panes (`Pane`, `PaneBoundary` in src/components/ui.jsx)
Panes under a `Segmented` control mount immediately and fade in with the CSS class `.sf-pane` (no fill-mode, so a pane is visible even if the animation never runs). Don't wrap panes in `AnimatePresence mode="wait"`. Each pane has its own error boundary with a translated "Try again" card. Inner `rise` children render in their final state.

## Notification icons (`src/notifyIcon.js`)
Native: `ic_stat_softflow` (white silhouette vector, tinted #6633D1) + `ic_notify_large` (colour logo); both are listed in `res/raw/keep_notification_icons.xml` so resource shrinking keeps them. Web: `icon: /icon-192.png`, `badge: /badge-96.png`. Every notification call spreads `NATIVE_ICON` / `WEB_ICON`.

## Voice clips
Anything read aloud goes through `speak(text)` (src/voice.js). Build the text with the helpers in `src/voiceText.js` so the app and the renderer agree; the clip id is a hash of `lang|text`.
After changing any spoken text: `node scripts/voice/texts.mjs` (writes /tmp/voice-texts.json) then `/home/box/tts312/bin/python scripts/voice/render.py /tmp/voice-texts.json`. Only changed lines re-render; stale clips are removed. A line with no clip falls back to device TTS, so nothing breaks in between.
Clips: Opus 32 kbps mono WebM, −18 LUFS, 0.25 s lead / 0.5 s tail. Service worker caches them on first play (CacheFirst `voice`); opening a relief guide prefetches its clips.
