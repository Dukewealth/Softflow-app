// Feature flags. Payments and accounts stay OFF until the backend/store setup in docs/PRICING.md and docs/ACCOUNTS.md is done.
// Turn on per deploy with Vercel env vars (VITE_PAYMENTS=1, VITE_AUTH=1); nothing is charged and nobody signs in while they're off.
const env = (typeof import.meta !== 'undefined' && import.meta.env) || {}
export const FLAGS = {
  plansVisible: env.VITE_PLANS !== '0', // the Plans page and its Profile row (prices shown as "coming soon" while payments are off)
  payments: env.VITE_PAYMENTS === '1',
  auth: env.VITE_AUTH === '1',
}
