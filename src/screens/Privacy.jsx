import { motion } from 'framer-motion'
import { ShieldCheck, Smartphone, Trash2, Bell, Image, Stethoscope } from 'lucide-react'
import { Card, SectionHeader, IconMark, PrimaryButton, TINT, stagger, rise } from '../components/ui'
import { UserRound, ArrowUpRight } from 'lucide-react'
const goHome = () => { history.pushState({}, '', '/'); dispatchEvent(new PopStateEvent('popstate')) }
const ITEMS = [
  [Smartphone, TINT.lav, 'Your data stays on this device', 'Everything you log (periods, ovulation, signs, notes, check-ins and badges) is saved only in this browser’s local storage. Softflow has no account and no server, and nothing you log is sent anywhere.'],
  [ShieldCheck, TINT.sage, 'No tracking, no ads, no selling', 'We don’t use analytics, advertising or tracking cookies, and we never share or sell your health data. Photos load from Unsplash and Pexels, and fonts from Google Fonts, which see a normal web request (like any website) but none of your logs.'],
  [Trash2, TINT.pink, 'You’re in control', 'You can delete everything at any time from your Profile. Clearing your browser data, or uninstalling the app, also deletes your logs. There’s no cloud sync, so use “Back up my data” to save a file you keep yourself, and “Restore from backup” to bring it back on this or a new phone. The file stays with you; we never see it.'],
  [Bell, TINT.sand, 'Reminders', 'Reminders use your browser’s notifications on this device only. They aren’t sent from a server, so they work best while Softflow is open or installed.'],
  [Stethoscope, TINT.lav, 'Not medical advice', 'Softflow is for gentle education and self-awareness. It isn’t a medical device, a diagnosis or a form of contraception. Please talk with your healthcare provider about your health.'],
  [Image, TINT.sage, 'Photos', 'Photos come from Unsplash and Pexels under their free licenses, and the breast self-exam drawings are public-domain National Cancer Institute illustrations (plus one CC BY 3.0 diagram by Blausen Medical). Full credits are in Profile.'],
]
export default function Privacy() {
  return <motion.div variants={stagger} initial="hidden" animate="show">
    <header><button onClick={() => history.state?.sfIn ? history.back() : goHome()} className="text-xs font-semibold text-amethyst min-h-[44px]">← Back to Softflow</button>
      <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">Privacy & your data</h1>
      <p className="text-sm text-muted">Short, honest and in plain words. Last updated October 2026.</p></header>
    <div className="flex flex-col gap-2.5 mt-4">{ITEMS.map(([I, t, h, b]) => <Card key={h} className="p-4 flex gap-3"><IconMark tint={t}><I size={22} className="text-amethyst" /></IconMark>
      <div><p className="font-bold text-plum text-sm">{h}</p><p className="text-[12px] text-muted mt-1 leading-relaxed">{b}</p></div></Card>)}</div>
    <SectionHeader title="Back up, restore or delete" />
    <motion.a variants={rise} whileTap={{ scale: .98 }} href="/profile" onClick={e => { e.preventDefault(); history.pushState({ sfIn: 1 }, '', '/profile'); dispatchEvent(new PopStateEvent('popstate')); setTimeout(() => document.getElementById('backup')?.scrollIntoView({ block: 'start' }), 300) }} className="block">
      <Card className="p-4 flex items-center gap-3"><IconMark tint={TINT.lav}><UserRound size={22} className="text-amethyst" /></IconMark><div className="flex-1"><p className="font-bold text-plum text-sm">Manage your data in Profile</p><p className="text-[12px] text-muted">Back up, restore from a file, or delete everything</p></div>
        <span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span></Card></motion.a>
  </motion.div>
}
