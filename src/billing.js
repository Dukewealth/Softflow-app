// Billing scaffold. OFF unless FLAGS.payments. Native (Android/iOS): RevenueCat, which wraps Google Play and the App Store
// and returns localised store prices. Web: Paystack (cards and mobile money in Ghana, Nigeria, Kenya, South Africa).
// Setup and the server-side pieces you still need are in docs/PRICING.md. Nothing here charges anyone while the flag is off.
import { Capacitor } from '@capacitor/core'
import { FLAGS } from './flags'
const env = import.meta.env || {}
export const PRODUCTS = { plus: { month: 'softflow_plus_monthly', year: 'softflow_plus_yearly' }, pro: { month: 'softflow_pro_monthly', year: 'softflow_pro_yearly' } }
const off = () => Promise.reject(new Error('payments-off'))
const load = name => import(/* @vite-ignore */ name) // the SDKs are installed only when billing is switched on
export async function initBilling() {
  if (!FLAGS.payments) return null
  if (Capacitor.isNativePlatform()) { const { Purchases } = await load('@revenuecat/purchases-capacitor')
    await Purchases.configure({ apiKey: Capacitor.getPlatform() === 'ios' ? env.VITE_RC_IOS_KEY : env.VITE_RC_ANDROID_KEY }); return 'revenuecat' }
  return env.VITE_PAYSTACK_PUBLIC_KEY ? 'paystack' : null
}
export async function purchase(plan, period, { email } = {}) {
  if (!FLAGS.payments) return off()
  if (Capacitor.isNativePlatform()) { const { Purchases } = await load('@revenuecat/purchases-capacitor'); const o = await Purchases.getOfferings()
    const pkg = o.current?.availablePackages.find(p => p.product.identifier === PRODUCTS[plan][period]); if (!pkg) throw new Error('product-missing')
    return Purchases.purchasePackage({ aPackage: pkg }) }
  // Paystack inline checkout: the plan code comes from your Paystack dashboard; verify the reference on your server before unlocking.
  const PaystackPop = (await load('https://js.paystack.co/v2/inline.js')).default || window.PaystackPop
  return new Promise((resolve, reject) => new PaystackPop().newTransaction({ key: env.VITE_PAYSTACK_PUBLIC_KEY, email, planCode: env[`VITE_PAYSTACK_${plan.toUpperCase()}_${period.toUpperCase()}`], onSuccess: resolve, onCancel: () => reject(new Error('cancelled')) }))
}
export async function restore() { if (!FLAGS.payments || !Capacitor.isNativePlatform()) return off(); const { Purchases } = await load('@revenuecat/purchases-capacitor'); return Purchases.restorePurchases() }
// Current entitlement. Everything is free while payments are off.
export const entitlement = () => (FLAGS.payments ? localStorage.getItem('sf-plan') || 'free' : 'free')
