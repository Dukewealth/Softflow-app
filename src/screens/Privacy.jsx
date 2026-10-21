import { tx } from '../i18n.js'
import { motion } from 'framer-motion'
import { ShieldCheck, Smartphone, Trash2, Bell, Image, Stethoscope } from 'lucide-react'
import { Card, SectionHeader, IconMark, PrimaryButton, TINT, stagger, rise } from '../components/ui'
import { UserRound, ArrowUpRight, LifeBuoy, FileText, Baby } from 'lucide-react'
import { DocLink } from './Legal'
const goHome = () => { history.pushState({}, '', '/'); dispatchEvent(new PopStateEvent('popstate')) }
const ITEMS = [
  [Smartphone, TINT.lav, tx("Your data stays on this device"), tx("Everything you log (periods, ovulation, signs, notes, check-ins and badges) is saved only on this device (in the app’s local storage). Softflow has no account and no server, and nothing you log is sent anywhere.")],
  [ShieldCheck, TINT.sage, tx("No ads, no selling, no health data in analytics"), tx("We never use advertising or tracking cookies, and we never share or sell your data. If “Share anonymous usage” is on in Profile, Softflow sends anonymous counts to PostHog on EU servers: that the app was opened, which screen or guide was viewed, and the app version, language and platform. It uses a random ID kept on this device, no cookies and no IP address, and never your name, photo, dates, symptoms, notes or any health data. It’s off by default in the EU and UK, and you can turn it off at any time. The other internet requests are for photos, fonts and book covers; those services see a normal request but never your logs.")],
  [Trash2, TINT.pink, tx("You’re in control"), tx("You can delete everything at any time from your Profile. Clearing your browser data, or deleting the app, also deletes your logs. There’s no cloud sync, so use “Back up my data” to save a file you keep yourself, and “Restore from backup” to bring it back on this or a new phone. The file stays with you; we never see it.")],
  [Bell, TINT.sand, tx("Reminders"), tx("Period, fertile-window and self-exam reminders are scheduled by your own phone. In the iPhone and Android apps they arrive like any notification; on the web they use your browser’s notifications and work best while Softflow is open or installed. Nothing is sent from a server.")],
  [Stethoscope, TINT.lav, tx("Not medical advice"), tx("Softflow is for gentle education and self-awareness. It isn’t a medical device, a diagnosis or a form of contraception. Please talk with your healthcare provider about your health.")],
  [Baby, TINT.pink, tx("Children"), tx("Softflow is made for people who menstruate, including teens. It never collects personal or health information from anyone; the only thing it can send is the anonymous usage counts described above, which you can turn off.")],
  [Image, TINT.sage, tx("Photos"), tx("Photos come from Unsplash and Pexels under their free licenses, and the breast self-exam drawings are public-domain National Cancer Institute illustrations (plus one CC BY 3.0 diagram by Blausen Medical). Full credits are in Profile.")],
]
export default function Privacy() {
  return <motion.div variants={stagger} initial="hidden" animate="show">
    <header><button onClick={() => history.state?.sfIn ? history.back() : goHome()} className="text-xs font-semibold text-amethyst min-h-[44px]">{tx("← Back to Softflow")}</button>
      <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("Privacy & your data")}</h1>
      <p className="text-sm text-muted">{tx("Short, honest and in plain words. Last updated October 2026.")}</p></header>
    <div className="flex flex-col gap-2.5 mt-4 tab:grid tab:grid-cols-2 tab:items-start">{ITEMS.map(([I, t, h, b]) => <Card key={h} className="p-4 flex gap-3"><IconMark tint={t}><I size={22} className="text-amethyst" /></IconMark>
      <div><p className="font-bold text-plum text-sm">{h}</p><p className="text-[12px] text-muted mt-1 leading-relaxed">{b}</p></div></Card>)}</div>
    <SectionHeader title={tx("Back up, restore or delete")} />
    <motion.a variants={rise} whileTap={{ scale: .98 }} href="/profile" onClick={e => { e.preventDefault(); history.pushState({ sfIn: 1 }, '', '/profile'); dispatchEvent(new PopStateEvent('popstate')); setTimeout(() => document.getElementById('backup')?.scrollIntoView({ block: 'start' }), 300) }} className="block">
      <Card className="p-4 flex items-center gap-3"><IconMark tint={TINT.lav}><UserRound size={22} className="text-amethyst" /></IconMark><div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Manage your data in Profile")}</p><p className="text-[12px] text-muted">{tx("Back up, restore from a file, or delete everything")}</p></div>
        <span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span></Card></motion.a>
    <SectionHeader title={tx("More")} />
    <div className="flex flex-col gap-2.5"><DocLink to="/support" I={LifeBuoy} t={TINT.lav} h={tx("Help & support")} sub={tx("Quick answers, and how to reach us")} /><DocLink to="/terms" I={FileText} t={TINT.sand} h={tx("Terms of use")} sub={tx("The short, plain-words version")} /></div>
  </motion.div>
}
