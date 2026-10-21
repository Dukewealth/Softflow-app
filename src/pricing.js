// Local pricing. Anchors: US Plus $2.99 / Pro $10, Ghana GH₵15 / GH₵50 a month. Other countries use fair
// purchasing-power prices in local currency (Pro ≈ 3.3× Plus). Yearly = 10× monthly (2 months free).
// When payments are on, the store/RevenueCat price (already localised) replaces these. See docs/PRICING.md.
// [currency, Plus monthly, Pro monthly]
export const PRICES = {
  US: ['USD', 2.99, 10], GH: ['GHS', 15, 50],
  CA: ['CAD', 3.99, 12.99], GB: ['GBP', 2.49, 7.99], IE: ['EUR', 2.99, 9.99], DE: ['EUR', 2.99, 9.99], FR: ['EUR', 2.99, 9.99], NL: ['EUR', 2.99, 9.99], BE: ['EUR', 2.99, 9.99], AT: ['EUR', 2.99, 9.99], FI: ['EUR', 2.99, 9.99], LU: ['EUR', 2.99, 9.99],
  IT: ['EUR', 2.49, 7.99], ES: ['EUR', 2.49, 7.99], PT: ['EUR', 1.99, 6.49], GR: ['EUR', 1.99, 6.49], CH: ['CHF', 2.99, 9.99], SE: ['SEK', 35, 115], NO: ['NOK', 35, 115], DK: ['DKK', 22, 75], PL: ['PLN', 7.99, 26.99],
  AU: ['AUD', 4.49, 14.99], NZ: ['NZD', 4.99, 16.99], JP: ['JPY', 400, 1300], KR: ['KRW', 3900, 13000], SG: ['SGD', 2.98, 9.98], AE: ['AED', 9.99, 32.99],
  IN: ['INR', 99, 329], PK: ['PKR', 299, 999], BD: ['BDT', 149, 499], PH: ['PHP', 99, 329], ID: ['IDR', 25000, 83000], VN: ['VND', 39000, 129000], TR: ['TRY', 59, 199],
  NG: ['NGN', 1500, 5000], KE: ['KES', 199, 650], ZA: ['ZAR', 29, 99], EG: ['EGP', 59, 199], MA: ['MAD', 19, 63], SN: ['XOF', 1000, 3300], CI: ['XOF', 1000, 3300], CM: ['XAF', 1000, 3300], UG: ['UGX', 5900, 19500], TZ: ['TZS', 4900, 16500], RW: ['RWF', 2500, 8300],
  MX: ['MXN', 39, 129], BR: ['BRL', 9.9, 32.9], CO: ['COP', 7900, 26000], CL: ['CLP', 1990, 6500], PE: ['PEN', 6.9, 22.9], AR: ['USD', 1.49, 4.99],
}
// Countries not listed fall back to USD with a purchasing-power band: high income keeps the US price.
const LOW = new Set(['ET', 'MW', 'MZ', 'MG', 'ZM', 'ZW', 'SL', 'LR', 'GN', 'BF', 'ML', 'NE', 'TG', 'BJ', 'NP', 'MM', 'KH', 'LA', 'HT', 'BO', 'NI', 'HN', 'AF', 'YE', 'SD', 'SS', 'CD', 'CG', 'TD', 'BI', 'SO'])
const MID = new Set(['LK', 'TH', 'MY', 'CN', 'UA', 'RO', 'BG', 'RS', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'DZ', 'TN', 'JO', 'LB', 'IQ', 'IR', 'EC', 'GT', 'SV', 'DO', 'PY', 'VE', 'CU', 'JM', 'BW', 'NA', 'AO', 'GA', 'ZW'])
export const fallback = cc => LOW.has(cc) ? ['USD', 0.99, 3.29] : MID.has(cc) ? ['USD', 1.49, 4.99] : PRICES.US
// time zone → country, for phones whose language is just "en-US"
const TZ = { 'Africa/Accra': 'GH', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA', 'Africa/Cairo': 'EG', 'Africa/Casablanca': 'MA', 'Africa/Dakar': 'SN', 'Africa/Abidjan': 'CI', 'Africa/Douala': 'CM', 'Africa/Kampala': 'UG', 'Africa/Dar_es_Salaam': 'TZ', 'Africa/Kigali': 'RW', 'Africa/Addis_Ababa': 'ET',
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Asia/Manila': 'PH', 'Asia/Jakarta': 'ID', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Singapore': 'SG', 'Asia/Dubai': 'AE', 'Europe/Istanbul': 'TR',
  'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT', 'Europe/Lisbon': 'PT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Warsaw': 'PL', 'Europe/Athens': 'GR', 'Europe/Helsinki': 'FI',
  'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR', 'America/Bogota': 'CO', 'America/Santiago': 'CL', 'America/Lima': 'PE', 'America/Argentina/Buenos_Aires': 'AR', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Pacific/Auckland': 'NZ' }
export function detectCountry({ tz, langs = [] } = {}) {
  try { tz ??= Intl.DateTimeFormat().resolvedOptions().timeZone } catch {}
  if (tz && TZ[tz]) return TZ[tz]
  for (const l of langs) { const m = /^[a-z]{2,3}-([A-Z]{2})$/.exec(l); if (m) return m[1] }
  if (tz?.startsWith('America/')) return 'US'
  return 'US'
}
// yearly ≈ 10 months, kept "nice": 2.99 → 29.99, 15 → 150, 10 → 100
export const yearly = m => Number.isInteger(m) ? m * 10 : Math.round(m * 10) - 0.01
export function priceFor(cc) {
  const [currency, plus, pro] = PRICES[cc] || fallback(cc)
  return { country: cc, currency, plus: { month: plus, year: yearly(plus) }, pro: { month: pro, year: yearly(pro) } }
}
export const fmtPrice = (n, currency, locale = 'en', cc) => {
  const loc = cc ? `${locale.slice(0, 2)}-${cc}` : locale
  const o = { style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }
  try { return new Intl.NumberFormat(loc, o).format(n) } catch { return new Intl.NumberFormat(locale, o).format(n) }
}
// What each plan includes. Health and safety information is never behind a payment.
export const FEATURES = {
  free: ['Period, ovulation and symptom tracking', 'Predictions, calendar and your inner seasons', 'Every relief guide and period lesson', 'Monthly breast self-check and reminders', 'Daily notes, mood check-ins and breathing', 'Backup to a file, English, French and Spanish'],
  plus: ['Everything in Free', 'Cycle insights and trends', 'A PDF report to share with your doctor', 'Haven audio and guided meditations', 'Themes and app icons', 'A private journal'],
  pro: ['Everything in Plus', 'Encrypted backup and sync across devices', 'Full guided programs', 'Trying-to-conceive mode'],
}
