# SEO and answer-engine optimisation (AEO)

Softflow's app is a client-rendered SPA, so search and AI engines get **pre-rendered static pages** for the public content. The app itself is unchanged.

## What's built (`npm run build` → `scripts/seo/prerender.mjs`)
| Output | What it is |
|---|---|
| `/learn`, `/fr/learn`, `/es/learn` | Landing page with short, direct answers (period cramps, fertile window, normal period, pregnancy on your period, PMS vs PMDD, when to see a doctor, breast self-check), plus links to every page |
| `/learn/<lesson>` | The 9 "Your period, explained" lessons (body, normal, products, hygiene, food, move, sex, pms, check), with sources |
| `/learn/relief-<symptom>` | The 8 relief guides (cramps, lower-back, fatigue, bloating, headache, low-mood, nausea, tender-breasts) |
| `/learn/breast-self-exam`, `/learn/faq`, `/learn/about` | Breast check guide, Help & FAQ, About |
| `sitemap.xml` | 64 URLs, each with hreflang alternates (en, fr, es, x-default) |
| `robots.txt` | Allows everything, and names Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended, Applebot, DuckDuckBot and YandexBot explicitly |
| `llms.txt` | A plain summary and link list for AI assistants |
| `/21c02755714e5cc226670a0eb0a2786e.txt` | IndexNow key file |
| `index.html` (app) | Description, canonical, Open Graph/Twitter (already there), hreflang (`/?lang=fr` etc.), JSON-LD `Organization`, `WebSite` and `MobileApplication` (free `Offer`) |

Every page has its own title, meta description, canonical, hreflang, Open Graph and Twitter tags, and JSON-LD: `FAQPage` (landing, FAQ), `HowTo` (relief guides, breast check), `MedicalWebPage` with `citation` links to the NHS, ACOG, WHO, Mayo Clinic and FDA pages it's based on (lessons, guides), and `BreadcrumbList`. The content comes straight from the app (`src/helpFaq.js`, `PeriodEd.jsx`, `ReliefGuide.jsx`, `BreastExam.jsx`) and its translations, so the pages stay in sync with the app. Words used only on these pages live in `scripts/seo/copy.mjs` (EN/FR/ES). The pages use the design-system tokens (see DESIGN_SYSTEM.md → "Static /learn pages").

> No clinician has reviewed the content yet. The pages cite their sources but don't claim a medical reviewer. If one does review them, add `reviewedBy` in `prerender.mjs`.

`/?lang=fr` (or `es`, `en`) opens the app in that language and saves it as her choice.

## Core Web Vitals
- The other tabs and pages are code-split and prefetched once the browser is idle. The main bundle went from 880 KB to 684 KB.
- The font stylesheet is preloaded. Images on the static pages have their width and height set, and the in-app photos sit in fixed-size frames, so nothing shifts as they load.
- Lighthouse (mobile): /learn pages score performance 94–95, SEO 100, accessibility 100. The app scores performance 74 (LCP 4.4 s), the same as before, SEO 100 and accessibility 100. The next big win would be loading only the active language's translations and self-hosting the fonts.

## What you need to do
1. **Custom domain (most important).** A `vercel.app` subdomain ranks far worse than your own domain (e.g. `softflow.app`). Buy one, add it in Vercel → Project → Settings → Domains, then set the project env var `SITE_URL=https://softflow.app` and redeploy. Canonicals, hreflang, the sitemap and llms.txt all follow `SITE_URL`. Keep `softflow-olive.vercel.app` as a redirect to the new domain.
2. **Google Search Console.** https://search.google.com/search-console → Add property → *URL prefix* → your URL → *HTML tag*. Copy only the `content` value, set it as the Vercel env var `GOOGLE_SITE_VERIFICATION` (Production), redeploy, then click *Verify*. Then go to Sitemaps and submit `sitemap.xml`. (With a custom domain, the *Domain* property with a DNS TXT record works too.)
3. **Bing Webmaster Tools.** https://www.bing.com/webmasters → Add site, or import it from Search Console (quickest). With manual setup, choose *HTML meta tag*, set `BING_SITE_VERIFICATION` to its `content` value, redeploy and verify. Then go to Sitemaps and submit `sitemap.xml`.
4. **IndexNow (Bing, Yandex, Seznam, Naver).** After each production deploy, run `node scripts/seo/indexnow.mjs` (it checks the key file is live, then submits every sitemap URL). If you change the domain, keep the same key.
5. **Check it.** https://search.google.com/test/rich-results on `/learn` (FAQ), `/learn/relief-cramps` (HowTo) and `/learn/body`; https://validator.schema.org; and in Search Console, *URL inspection* → *Request indexing* for `/learn`.

Note: Google currently shows FAQ and HowTo rich results only for a few authoritative sites, but the markup still helps engines and AI assistants understand the pages.
