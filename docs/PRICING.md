# Pricing, plans and billing

**Status: payments are OFF.** The Plans page is visible (Profile → Plans & account → Softflow Plus & Pro, or `/plans`) and shows local prices marked "Coming soon". Nothing can be bought, and no feature is locked. Flags are in `src/flags.js`:

| Env var (Vercel → Settings → Environment Variables) | Default | Effect |
|---|---|---|
| `VITE_PLANS` | on (`0` hides it) | Plans page and Profile row. The structured data says "free to start" while it's visible |
| `VITE_PAYMENTS` | off (`1` enables) | Purchase buttons and plan gating |
| `VITE_AUTH` | off (`1` enables) | Sign-in (see ACCOUNTS.md) |

## Plans
| | Free | Plus | Pro |
|---|---|---|---|
| Period, ovulation and symptom tracking, predictions, calendar, seasons | ✓ | ✓ | ✓ |
| Every relief guide, period lesson, breast self-check, warning signs, reminders, daily notes | ✓ | ✓ | ✓ |
| Mood check-ins, breathing, backup to a file, 3 languages | ✓ | ✓ | ✓ |
| Cycle insights and trends, PDF doctor report, Haven audio and meditations, themes and icons, private journal | | ✓ | ✓ |
| Encrypted backup and sync across devices, full guided programs, trying-to-conceive mode | | | ✓ |

**Rule:** health and safety information (guides, lessons, breast check, warning signs, reminders) is never behind a payment. That's also written on the Plans page. No dark patterns: no pre-selected yearly plan, no countdowns or fake discounts, the free plan is shown first, and "cancel anytime" plus "the store confirms the final price" are on the page.

## Prices (`src/pricing.js`)
Anchors: **US** Plus $2.99 and Pro $10 a month; **Ghana** Plus GH₵15 and Pro GH₵50. Other countries get fair purchasing-power prices in local currency, with Pro at about 3.3× Plus (checked by `tests/pricing.test.mjs`). Yearly is 10× monthly, so 2 months free. Countries not in the table pay USD in one of three bands: low-income $0.99 / $3.29, middle-income $1.49 / $4.99, and everyone else the US price. The country comes from the time zone (so a Ghanaian phone set to "en-US" still sees cedis), then the language region, then US.

| Country | Currency | Plus / month | Plus / year | Pro / month | Pro / year |
|---|---|---|---|---|---|
| US | USD | $2.99 | $29.99 | $10 | $100 |
| GH | GHS | GH₵15 | GH₵150 | GH₵50 | GH₵500 |
| CA | CAD | $3.99 | $39.99 | $12.99 | $129.99 |
| GB | GBP | £2.49 | £24.99 | £7.99 | £79.99 |
| IE | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| DE | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| FR | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| NL | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| BE | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| AT | EUR | € 2,99 | € 29,99 | € 9,99 | € 99,99 |
| FI | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| LU | EUR | €2.99 | €29.99 | €9.99 | €99.99 |
| IT | EUR | €2.49 | €24.99 | €7.99 | €79.99 |
| ES | EUR | €2.49 | €24.99 | €7.99 | €79.99 |
| PT | EUR | €1.99 | €19.99 | €6.49 | €64.99 |
| GR | EUR | €1.99 | €19.99 | €6.49 | €64.99 |
| CH | CHF | CHF 2.99 | CHF 29.99 | CHF 9.99 | CHF 99.99 |
| SE | SEK | 35 kr | 350 kr | 115 kr | 1 150 kr |
| NO | NOK | 35 kr | 350 kr | 115 kr | 1 150 kr |
| DK | DKK | 22 kr. | 220 kr. | 75 kr. | 750 kr. |
| PL | PLN | 7,99 PLN | 79,99 PLN | 26,99 PLN | 269,99 PLN |
| AU | AUD | $4.49 | $44.99 | $14.99 | $149.99 |
| NZ | NZD | $4.99 | $49.99 | $16.99 | $169.99 |
| JP | JPY | ¥400 | ¥4,000 | ¥1,300 | ¥13,000 |
| KR | KRW | ₩3,900 | ₩39,000 | ₩13,000 | ₩130,000 |
| SG | SGD | $2.98 | $29.99 | $9.98 | $99.99 |
| AE | AED | AED 9.99 | AED 99.99 | AED 32.99 | AED 329.99 |
| IN | INR | ₹99 | ₹990 | ₹329 | ₹3,290 |
| PK | PKR | Rs 299 | Rs 2,990 | Rs 999 | Rs 9,990 |
| BD | BDT | BDT 149 | BDT 1,490 | BDT 499 | BDT 4,990 |
| PH | PHP | ₱99 | ₱990 | ₱329 | ₱3,290 |
| ID | IDR | Rp 25.000 | Rp 250.000 | Rp 83.000 | Rp 830.000 |
| VN | VND | ₫39,000 | ₫390,000 | ₫129,000 | ₫1,290,000 |
| TR | TRY | TRY 59 | TRY 590 | TRY 199 | TRY 1,990 |
| NG | NGN | ₦1,500 | ₦15,000 | ₦5,000 | ₦50,000 |
| KE | KES | Ksh 199 | Ksh 1,990 | Ksh 650 | Ksh 6,500 |
| ZA | ZAR | R 29 | R 290 | R 99 | R 990 |
| EG | EGP | EGP 59 | EGP 590 | EGP 199 | EGP 1,990 |
| MA | MAD | MAD 19 | MAD 190 | MAD 63 | MAD 630 |
| SN | XOF | F CFA 1,000 | F CFA 10,000 | F CFA 3,300 | F CFA 33,000 |
| CI | XOF | F CFA 1,000 | F CFA 10,000 | F CFA 3,300 | F CFA 33,000 |
| CM | XAF | FCFA 1,000 | FCFA 10,000 | FCFA 3,300 | FCFA 33,000 |
| UG | UGX | USh 5,900 | USh 59,000 | USh 19,500 | USh 195,000 |
| TZ | TZS | TSh 4,900 | TSh 49,000 | TSh 16,500 | TSh 165,000 |
| RW | RWF | RF 2,500 | RF 25,000 | RF 8,300 | RF 83,000 |
| MX | MXN | MX$39 | MX$390 | MX$129 | MX$1,290 |
| BR | BRL | R$9.90 | R$98.99 | R$32.90 | R$328.99 |
| CO | COP | COP 7,900 | COP 79,000 | COP 26,000 | COP 260,000 |
| CL | CLP | CLP 1,990 | CLP 19,900 | CLP 6,500 | CLP 65,000 |
| PE | PEN | PEN 6.90 | PEN 68.99 | PEN 22.90 | PEN 228.99 |
| AR | USD | $1.49 | $14.99 | $4.99 | $49.99 |
Once payments are on, the **store price wins**: Google Play and the App Store localise and tax prices themselves, and RevenueCat returns them. Set the same price points in each store using this table. The table is then only the web/Paystack price and the "before you pay" preview.

## Billing scaffold (`src/billing.js`)
- **Android/iOS: RevenueCat** (wraps Google Play Billing and StoreKit; handles receipts, renewals, refunds and restore).
- **Web: Paystack** (cards and mobile money in Ghana, Nigeria, Kenya and South Africa).
- Product IDs: `softflow_plus_monthly`, `softflow_plus_yearly`, `softflow_pro_monthly`, `softflow_pro_yearly`, with entitlements `plus` and `pro`.

### What you need to set up (then send me the keys)
1. **Google Play Console:** finish the app listing and a closed test track, set up a payments profile (merchant account), and create the 4 subscription products above with their base plans and prices per country. Then link a Google Cloud service account to RevenueCat.
2. **Apple (when the iOS app ships):** Apple Developer Program ($99/yr), Paid Apps agreement plus banking and tax, and the 4 auto-renewable subscriptions in one group in App Store Connect. Then an App Store Connect API key in RevenueCat.
3. **RevenueCat:** create a project, add both apps, entitlements `plus` and `pro`, and an offering "default" with the 4 packages. Give me the public SDK keys → `VITE_RC_ANDROID_KEY`, `VITE_RC_IOS_KEY`. I'll then add `@revenuecat/purchases-capacitor` and rebuild the APK.
4. **Paystack (web, Africa):** business account with verification documents, and 4 Plans (monthly/yearly × Plus/Pro) per currency. Give me the public key → `VITE_PAYSTACK_PUBLIC_KEY` and the plan codes → `VITE_PAYSTACK_PLUS_MONTH`, `VITE_PAYSTACK_PLUS_YEAR`, `VITE_PAYSTACK_PRO_MONTH`, `VITE_PAYSTACK_PRO_YEAR`. Paystack payments **must be verified on a server** (the secret key never goes in the app). That needs the backend from ACCOUNTS.md (a Supabase Edge Function for `verify` and a webhook). Allow `https://js.paystack.co` and `https://api.paystack.co` in the CSP (`scripts/security-headers.mjs`).
5. Privacy policy and store listings: say that payments are handled by Google, Apple or Paystack, and that Softflow never sees card details.

## Free trial and the device marker (`src/trialMarker.js`)
A trial can run only once per device. The marker stores only the first-run time, whether a trial ran, and on Android a SHA-256 hash of `ANDROID_ID`. No personal data. It's in the in-app privacy FAQ ("Does Softflow remember this device?").
- **iOS:** Keychain (survives deleting the app), via `capacitor-secure-storage-plugin` once the iOS app is built.
- **Android:** app storage is wiped on uninstall, and Auto Backup is off (`allowBackup=false`), so on its own this is **best effort**. Install `@capacitor/device` to store the hashed `ANDROID_ID`. Once the backend exists, check that hash on the server when a trial starts, which is the only reliable way. Google Play's own rule (one free trial per Google account per subscription) also applies.
- **Web/PWA:** localStorage plus IndexedDB, best effort (clearing site data removes it).
