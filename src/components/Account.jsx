import { tx } from '../i18n.js'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Cloud, BellRing, Sparkles, Mail } from 'lucide-react'
import { Sheet } from './LogSheets'
import { IconMark, PrimaryButton, SecondaryButton, TINT, stagger, rise } from './ui'
import { FLAGS } from '../flags'
import { magicLink, oauth, signedIn } from '../auth'
import { initial, startSession, eligible, markShown } from '../softGate'
import { track } from '../analytics'
import { loadMarker } from '../trialMarker'
import { useCycle, keyOf, diffDays, parseKey } from '../cycle'
import { phaseOn } from '../notify'
const Benefit = ({ I, tint, t, s }) => <motion.div variants={rise} className="flex gap-3 items-start py-2"><IconMark tint={tint}><I size={22} className="text-amethyst" /></IconMark><div><p className="font-bold text-plum text-sm">{t}</p><p className="text-[12px] text-muted leading-snug">{s}</p></div></motion.div>
const Benefits = () => <>
  <Benefit I={BellRing} tint={TINT.lav} t={tx("Reminders and backup across devices")} s={tx("Pick up on a new phone right where you left off.")} />
  <Benefit I={Cloud} tint={TINT.sage} t={tx("Your data stays yours")} s={tx("Your logs stay on this phone. Sync is something you turn on, encrypted.")} />
  <Benefit I={Sparkles} tint={TINT.pink} t={tx("Plus and Pro features")} s={tx("Insights, a doctor report, guided audio and more, when you want them.")} /></>
// Sign in / create account. With FLAGS.auth off it explains that accounts are coming, and that nothing is needed.
function AccountBody() {
  const [email, setEmail] = useState(''), [sent, setSent] = useState(''), [err, setErr] = useState('')
  if (!FLAGS.auth) return <motion.p variants={rise} className="text-[12px] text-plum leading-snug rounded-2xl p-3 mt-2" style={{ background: TINT.sand }}><b>{tx("Accounts are coming soon.")}</b>{" "}{tx("You never need one: Softflow works fully without an account, and everything stays on this phone.")}</motion.p>
  const send = async () => { setErr(''); try { await magicLink(email); setSent(tx("Check your email for a sign-in link.")) } catch { setErr(tx("We couldn’t send the link. Please try again.")) } }
  return <motion.div variants={rise} className="mt-2 flex flex-col gap-2">
    <label className="text-sm font-bold text-plum" htmlFor="acct-email">{tx("Email")}</label>
    <input id="acct-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="h-12 px-4 rounded-2xl bg-white/80 border border-white text-plum text-sm" />
    <PrimaryButton onClick={send} disabled={!/.+@.+\..+/.test(email)}><Mail size={16} className="inline mr-1.5" />{tx("Email me a sign-in link")}</PrimaryButton>
    <SecondaryButton onClick={() => oauth('google')}>{tx("Continue with Google")}</SecondaryButton>
    <SecondaryButton onClick={() => oauth('apple')}>{tx("Continue with Apple")}</SecondaryButton>
    {(sent || err) && <p role="status" className="text-[12px] text-plum">{sent || err}</p>}</motion.div>
}
export function AccountSheet({ open, onClose }) {
  return createPortal(<AnimatePresence>{open && <Sheet key="acct" title={tx("Sign in or create an account")} sub={tx("Optional, and free.")} onClose={onClose} footer={<SecondaryButton className="w-full" onClick={onClose}>{tx("Close")}</SecondaryButton>}>
    <motion.div variants={stagger} initial="hidden" animate="show"><Benefits /><AccountBody /></motion.div></Sheet>}</AnimatePresence>, document.body)
}
// The soft sign-up card (see src/softGate.js for the rules). Rendered only on Home.
const KEY = 'sf-gate'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
export function SoftGate({ inRelief, onboarding }) {
  const { c, profile, periods } = useCycle(), today = keyOf()
  const onPeriod = !c.sample && (phaseOn(new Date(), { start: c.start, len: c.len, periodLen: c.periodLen, ov: c.ov, luteal: c.luteal }) === 'period' || periods.some(p => !p.end && p.start <= today && diffDays(new Date(), parseKey(p.start)) < profile.periodLen + 2)) // an open-ended log counts only for a few days
  const [open, setOpen] = useState(false), [acct, setAcct] = useState(false)
  useEffect(() => { let live = true
    loadMarker().then(m => { if (!live) return; const now = Date.now(); let s = load() || initial(m.first); s = { ...s, first: Math.min(s.first, m.first) }
      if (!sessionStorage.getItem('sf-session')) { s = startSession(s, now); sessionStorage.setItem('sf-session', '1') }
      if (!sessionStorage.getItem('sf-gate-seen') && eligible(s, now, { onPeriod, inRelief, onboarding, signedIn: signedIn() })) { s = markShown(s, now); sessionStorage.setItem('sf-gate-seen', '1'); setTimeout(() => { if (live) { setOpen(true); track('signup_card_shown') } }, 1500) }
      localStorage.setItem(KEY, JSON.stringify(s)) }).catch(() => {})
    return () => { live = false } }, [onPeriod, inRelief, onboarding])
  const later = () => { setOpen(false); track('signup_card_dismissed'); const s = load(); if (s) localStorage.setItem(KEY, JSON.stringify({ ...s, dismissed: Date.now() })) }
  return <>{createPortal(<AnimatePresence>{open && <Sheet key="gate" title={tx("Make Softflow yours everywhere")} sub={tx("No account is needed to keep using Softflow.")} onClose={later}
    footer={<div className="flex gap-2"><SecondaryButton className="flex-1" onClick={later}>{tx("Maybe later")}</SecondaryButton><PrimaryButton className="flex-1" onClick={() => { setOpen(false); setAcct(true) }}>{tx("Create account")}</PrimaryButton></div>}>
    <motion.div variants={stagger} initial="hidden" animate="show"><Benefits /></motion.div></Sheet>}</AnimatePresence>, document.body)}
    <AccountSheet open={acct} onClose={() => setAcct(false)} /></>
}
