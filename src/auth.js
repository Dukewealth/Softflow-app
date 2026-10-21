// Accounts scaffold (Supabase: email magic link, Google and Apple). OFF unless FLAGS.auth.
// Local data stays exactly as it is; sync is opt-in and only for Pro (encrypted). Setup: docs/ACCOUNTS.md.
import { FLAGS } from './flags'
const env = import.meta.env || {}
let client = null
async function sb() { if (!FLAGS.auth) throw new Error('auth-off'); if (client) return client
  const SDK = '@supabase/supabase-js'; const { createClient } = await import(/* @vite-ignore */ SDK); client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY); return client }
export const signedIn = () => FLAGS.auth && localStorage.getItem('sf-signed-in') === '1'
export async function magicLink(email) { const { error } = await (await sb()).auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/?tab=profile' } }); if (error) throw error }
export async function oauth(provider) { const { error } = await (await sb()).auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + '/?tab=profile' } }); if (error) throw error }
export async function signOut() { await (await sb()).auth.signOut(); localStorage.removeItem('sf-signed-in') }
