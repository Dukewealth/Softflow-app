import { cleanName, limitName, NAME_INPUT, isSubmitKey } from '../name'
import { tx } from '../i18n.js'
import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pencil, Check, Minus, Plus, CalendarHeart, Droplet, BellRing, BellPlus, HeartHandshake, ShieldCheck, Stethoscope, Image as ImageIcon, ArrowUpRight, LifeBuoy, DatabaseBackup, MessageCircleQuestion, Sparkles, UserRound } from 'lucide-react'
import { Card, SectionHeader, StatTile, IconMark, Disclosure, LanguagePicker, TINT, stagger, rise } from '../components/ui'
import { BackupData, RestoreData } from '../components/Backup'
import { DeleteData } from '../components/DeleteData'
import { useCycle, fmt, parseKey, SIGNS } from '../cycle'
import { IMG } from '../data'
import { FLAGS } from '../flags'
import { consented, setConsent } from '../analytics'
import { BarChart3 } from 'lucide-react'
import { AccountSheet } from '../components/Account'
import { signedIn } from '../auth'
import pkg from '../../package.json'

import { AvatarPicker, useAvatar, setAvatar } from '../avatar'
import { DailyNotesCard } from '../notifyClient'
import { InstallRow } from '../components/InstallKit'
import { isNative, askNotifyNative, shareNative } from '../native'
export const nav = to => { history.pushState({ sfIn: 1 }, '', to); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0) }
// Anonymous usage switch (see src/analytics.js): counts app opens and screens only, never health data.
function UsageRow() { const [on, setOn] = useState(consented)
  return <div id="usage"><Row tint={TINT.lav} icon={<BarChart3 size={22} className="text-amethyst" />} title={tx("Share anonymous usage")} sub={on ? tx("On · only which screens are opened, never your name, dates or health data") : tx("Off · helps us see how many people use Softflow. Never your name, dates or health data")}
    right={<Toggle label={tx("Share anonymous usage")} on={on} onClick={() => { setConsent(!on); setOn(!on) }} />} /></div> }
const Row = ({ icon, tint, title, sub, right }) => <Card className="p-3.5 flex items-center gap-3"><IconMark tint={tint}>{icon}</IconMark>
  <div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{title}</p>{sub && <p className="text-[12px] text-muted leading-snug">{sub}</p>}</div>{right}</Card>
const LinkRow = ({ to, ...p }) => <motion.a variants={rise} whileTap={{ scale: .98 }} href={to} onClick={e => { e.preventDefault(); nav(to) }} className="block"><Row {...p} right={<span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span>} /></motion.a>
export const Toggle = ({ on, onClick, label }) => <motion.button whileTap={{ scale: .95 }} onClick={onClick} aria-pressed={on} className={`h-10 px-4 rounded-full text-xs font-bold shrink-0 ${on ? 'bg-[#D7F2E1] text-plum' : 'bg-amethyst text-white shadow-md shadow-violet-300'}`}>{on ? tx("On") : tx("Turn on")}<span className="sr-only"> · {label}</span></motion.button>
export function Stepper({ value, min, max, onChange, unit, label }) {
  const b = 'w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30'
  return <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label={label}>
    <motion.button whileTap={{ scale: .9 }} className={b} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={tx("Shorter {0}", [label])}><Minus size={16} /></motion.button>
    <p className="w-12 text-center leading-none" aria-live="polite"><span className="block text-[17px] font-extrabold text-plum">{value}</span><span className="text-[10px] text-muted">{unit}</span></p>
    <motion.button whileTap={{ scale: .9 }} className={b} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={tx("Longer {0}", [label])}><Plus size={16} /></motion.button></div>
}
export async function askNotify() { if (isNative) { try { return await askNotifyNative() } catch { return false } } if (!('Notification' in window)) return false; let p = Notification.permission
  if (p === 'default') { try { p = await Notification.requestPermission() } catch {} } return p === 'granted' }

export default function Profile({ go }) {
  const { profile, setProfile, c, periods, ovulations, signs } = useCycle()
  const [acct, setAcct] = useState(false)
  const [editing, setEditing] = useState(false); const [draft, setDraft] = useState(profile.name); const [msg, setMsg] = useState('')
  const saveName = () => { const n = cleanName(draft); if (n) { setProfile({ name: n }); try { localStorage.setItem('sf-name-set', '1') } catch {} } else setDraft(profile.name); setEditing(false) }
  const stats = useMemo(() => { let badges = []; try { badges = JSON.parse(localStorage.getItem('sf-badges') || '[]') } catch {}
    const days = new Set([...c.logged.keys(), ...ovulations.map(o => o.date), ...Object.keys(signs).filter(k => signs[k].length)])
    const petals = Object.values(signs).flat().reduce((a, k) => a + (SIGNS.find(s => s.k === k)?.pts || 0), 0) + badges.length * 5
    return { days: days.size, periods: periods.length, petals } }, [c, periods, ovulations, signs])
  const last = c.periods.at(-1)
  const few = c.lens.length < 2
  const toggle = async (k, text) => { const next = !profile[k]; setProfile({ [k]: next }); if (!next) return say(tx("Reminder turned off"))
    const ok = await askNotify(); say(ok ? tx(text) : tx("{0} (shown in the app)", [tx(text)])) }
  const photo = useAvatar(); const [credits, setCredits] = useState(false); const [dataMore, setDataMore] = useState(false)
  const say = m => { setMsg(m); clearTimeout(say.t); say.t = setTimeout(() => setMsg(''), 2600) }
  return <motion.div variants={stagger} initial="hidden" animate="show">
    <header><div><p className="text-xs text-muted">{tx("Just for you")}</p><h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("Your profile")}</h1></div></header>

    <Card className="p-4 mt-4 overflow-hidden relative" style={{ background: 'linear-gradient(135deg,#E4D8FFcc,#F5CFF0b3)' }}>
      <div className="flex items-center gap-4">
        <AvatarPicker compact size={80} onSay={say} />
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            {editing ? <motion.form key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={e => { e.preventDefault(); saveName() }} className="flex items-center gap-1.5">
              <input autoFocus {...NAME_INPUT} enterKeyHint="done" value={draft} onChange={e => setDraft(limitName(e.target.value))} onKeyDown={e => { if (e.key === 'Enter' && !isSubmitKey(e)) e.preventDefault() }} onBlur={saveName} aria-label={tx("Your name")} className="min-w-0 flex-1 h-11 px-3.5 rounded-2xl bg-white/90 border border-white text-plum font-extrabold text-[17px] outline-none focus:ring-2 focus:ring-amethyst" />
              <button type="submit" onMouseDown={e => e.preventDefault()} aria-label={tx("Save name")} className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shrink-0"><Check size={18} /></button></motion.form>
              : <motion.button key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setDraft(profile.name); setEditing(true) }} aria-label={profile.name ? tx("Edit your name, {0}", [profile.name]) : tx("Add your name")} className="flex items-center gap-2 min-h-[44px] text-left">
                <span className="text-[22px] font-extrabold text-plum leading-tight truncate">{profile.name || tx("Add your name")}</span><span className="w-8 h-8 rounded-full bg-white/80 grid place-items-center text-amethyst shrink-0"><Pencil size={14} /></span></motion.button>}
          </AnimatePresence>
          <p className="text-[13px] text-muted leading-snug">{tx("Your space, your rhythm. Everything here stays with you 💜")}</p>
          {photo && <button onClick={() => { setAvatar(''); say('Photo removed. Your initial is back.') }} className="text-[12px] font-bold text-amethyst underline underline-offset-2 min-h-[32px]">{tx("Remove photo")}</button>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">
        <StatTile tint="#FFFFFF" value={stats.days} label={tx("days tracked")} />
        <StatTile tint="#FFFFFF" value={stats.periods} label={stats.periods === 1 ? tx("period logged") : tx("periods logged")} />
        <StatTile tint="#FFFFFF" value={`🌸 ${stats.petals}`} label={tx("petals earned")} />
      </div>
    </Card>

    <SectionHeader title={tx("Your cycle")} sub={few ? tx("Used for predictions until you’ve logged a few cycles.") : tx("Your logs now guide predictions (average {0} days).", [c.len])} />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
      <Row tint={TINT.lav} icon={<CalendarHeart size={22} className="text-amethyst" />} title={tx("Cycle length")} sub={few ? tx("Most cycles are 21–35 days") : tx("Logged average: {0} days", [c.len])}
        right={<Stepper label={tx("cycle length")} unit={tx("days")} value={profile.cycleLen} min={21} max={45} onChange={v => setProfile({ cycleLen: v })} />} />
      <Row tint={TINT.pink} icon={<Droplet size={22} className="text-[#C2416B]" />} title={tx("Period length")} sub={tx("Usually 3–7 days")}
        right={<Stepper label={tx("period length")} unit={tx("days")} value={profile.periodLen} min={2} max={10} onChange={v => setProfile({ periodLen: v })} />} />
      <motion.button variants={rise} whileTap={{ scale: .98 }} onClick={() => go('rhythm')} className="text-left"><Row tint={TINT.sage} icon={<CalendarHeart size={22} className="text-[#15803D]" />} title={last ? tx("Last period: {0}", [fmt(parseKey(last.start), { month: "long", day: "numeric" })]) : tx("No period logged yet")} sub={last ? tx("Next one expected around {0}", [fmt(c.nextPeriod)]) : tx("Log one in Cycle when it comes")}
        right={<span className="text-xs font-bold text-amethyst shrink-0 min-h-[44px] flex items-center">{tx("Edit in Cycle →")}</span>} /></motion.button>
    </div>

    <SectionHeader title={tx("Language")} sub={tx("Softflow speaks English, French and Spanish.")} />
    <motion.div variants={rise}><LanguagePicker /></motion.div>
    <SectionHeader title={tx("Reminders")} sub={tx("Gentle nudges, sent from your phone, never from a server.")} />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
      <Row tint={TINT.sand} icon={profile.examReminder ? <BellRing size={22} className="text-amethyst" /> : <BellPlus size={22} className="text-amethyst" />} title={tx("Breast check reminder")} sub={profile.examReminder ? tx("On · 3–5 days after your period") : tx("A gentle nudge each month")}
        right={<Toggle label={tx("Breast check reminder")} on={profile.examReminder} onClick={() => toggle('examReminder', 'We’ll gently remind you 3–5 days after your period')} />} />
      <Row tint={TINT.pink} icon={<Droplet size={22} className="text-[#C2416B]" />} title={tx("Period coming")} sub={profile.periodReminder ? tx("On · about 2 days before") : tx("A heads-up about 2 days before")}
        right={<Toggle label={tx("Period coming reminder")} on={profile.periodReminder} onClick={() => toggle('periodReminder', 'We’ll let you know about 2 days before')} />} />
      <Row tint={TINT.lav} icon={<CalendarHeart size={22} className="text-amethyst" />} title={tx("Fertile window")} sub={profile.ovulationReminder ? tx("On · the day it may begin") : tx("A note when your fertile window may begin")}
        right={<Toggle label={tx("Fertile window reminder")} on={profile.ovulationReminder} onClick={() => toggle('ovulationReminder', 'We’ll let you know when your fertile window may begin')} />} />
      <DailyNotesCard say={say} />
      <p className="text-[12px] text-muted px-1 leading-relaxed">{isNative ? tx("Reminders are scheduled on this phone, even when Softflow is closed. Nothing is sent to a server.") : tx("Honest note: on the web, reminders work while Softflow is open or installed on your home screen. The Softflow app can remind you even when it’s closed.")}</p>
    </div>

    <SectionHeader title={tx("Your data")} sub={tx("Back it up, bring it back, or start fresh.")} />
    <div id="backup" className="flex flex-col gap-2.5 scroll-mt-6 tab:grid tab:grid-cols-2 tab:items-start"><BackupData />
      <Disclosure title={tx("Restore or start fresh")} sub={tx("Bring back a backup file, or delete everything")} icon={<IconMark tint={TINT.lav}><DatabaseBackup size={22} className="text-amethyst" /></IconMark>} open={dataMore} setOpen={setDataMore}>
        <motion.div variants={stagger} initial="hidden" animate="show" className="flex flex-col gap-2.5 px-3 pb-3"><RestoreData /><DeleteData /></motion.div></Disclosure></div>

    <SectionHeader title={tx("Plans & account")} sub={tx("Optional. Softflow works fully without either.")} />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
      {FLAGS.plansVisible && <LinkRow to="/plans" tint={TINT.lav} icon={<Sparkles size={22} className="text-amethyst" />} title={tx("Softflow Plus & Pro")} sub={tx("See plans and prices for your country")} />}
      <motion.button variants={rise} whileTap={{ scale: .98 }} onClick={() => setAcct(true)} className="block w-full text-left"><Row tint={TINT.sage} icon={<UserRound size={22} className="text-[#15803D]" />} title={signedIn() ? tx("Your account") : tx("Sign in / create account")} sub={tx("Back up and sync across devices, when you want to")} right={<span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span>} /></motion.button>
    </div>
    <AccountSheet open={acct} onClose={() => setAcct(false)} />
    <SectionHeader title={tx("Privacy & about")} />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
    <LinkRow to="/privacy" tint={TINT.sage} icon={<ShieldCheck size={22} className="text-[#15803D]" />} title={tx("Your data stays on your phone")} sub={tx("Your health data never leaves this phone. Read the full privacy note.")} />
    <UsageRow />
    <LinkRow to="/help" tint={TINT.lav} icon={<MessageCircleQuestion size={22} className="text-amethyst" />} title={tx("Help & FAQ")} sub={tx("Answers about logging, predictions, reminders and backups")} />
    <LinkRow to="/support" tint={TINT.sand} icon={<LifeBuoy size={22} className="text-amethyst" />} title={tx("Support & terms")} sub={tx("How to reach us, and the terms of use")} />
      {!isNative && <InstallRow />}
      {isNative ? <motion.button variants={rise} whileTap={{ scale: .98 }} onClick={() => shareNative({ title: 'Softflow', text: 'A gentle cycle & wellness companion. Come join me 💜', url: 'https://softflow-olive.vercel.app' })} className="block w-full text-left"><Row tint={TINT.lav} icon={<img src="/icon-192.png" alt="" width="40" height="40" className="w-10 h-10 rounded-xl" />} title={tx("Share Softflow with her")} sub={tx("Send it to the women you love")} right={<span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span>} /></motion.button>
        : <LinkRow to="/install" tint={TINT.lav} icon={<img src="/icon-192.png" alt="" width="40" height="40" className="w-10 h-10 rounded-xl" />} title={tx("Share Softflow with her")} sub={tx("Install on your home screen, or share the QR and steps for iPhone and Android")} />}
      <Disclosure title={tx("Medical note & credits")} sub={tx("Not medical advice · photos, drawings and sources")} icon={<IconMark tint={TINT.pink}><ImageIcon size={22} className="text-amethyst" /></IconMark>} open={credits} setOpen={setCredits}>
        <div className="px-4 pb-4">
          <p className="text-[12px] text-plum leading-snug rounded-2xl p-3" style={{ background: TINT.sand }}><b>{tx("Not medical advice.")}</b>{" "}{tx("Softflow is gentle education, not a diagnosis or contraception. Talk with your healthcare provider about your health.")}</p>
          <ul className="text-[12px] text-muted leading-snug mt-1 space-y-1.5">
            <li>{tx("Lifestyle photos from")}{" "}<a href="https://unsplash.com/?utm_source=softflow&utm_medium=referral" target="_blank" rel="noopener" className="font-bold text-amethyst underline">{tx("Unsplash")}</a>{" "}{tx("(Unsplash License).")}</li>
            <li>{tx("Care photos from")}{" "}<a href="https://www.pexels.com" target="_blank" rel="noopener" className="font-bold text-amethyst underline">{tx("Pexels")}</a>{" "}{tx("(Pexels License): Sora Shimazaki, Kindel Media, RDNE Stock project, Andrea Piacquadio, Wagner Santos, Artem Podrez, Arina Krasnikova, Ketut Subiyanto.")}</li>
            <li>{tx("Breast self-exam drawings: National Cancer Institute, public domain, via Wikimedia Commons.")}</li>
            <li>{tx("Exam patterns:")}{" "}<a href="https://commons.wikimedia.org/wiki/File:Blausen_0144_BreastSelfExam_3Methods.png" target="_blank" rel="noopener" className="font-bold text-amethyst underline">{tx("Blausen Medical")}</a>{tx(", CC BY 3.0.")}</li>
            <li>{tx("Cycle diagram:")}{" "}<a href="https://commons.wikimedia.org/wiki/File:MenstrualCycle2_en.svg" target="_blank" rel="noopener" className="font-bold text-amethyst underline">{tx("Isometrik")}</a>{tx(", CC BY-SA 3.0. Period lesson photos: Letícia Alvares, Kaboompics, Anna Tarazevich, Alesia Kozik, Blue Bird, Andrea Piacquadio, Liza Summer, Cedric Fauntleroy. Haven photos: José Cango, Kaboompics (Pexels).")}</li>
            <li>{tx("Free classics from Standard Ebooks (CC0) and Project Gutenberg (public domain in the USA). Some book covers from")}{" "}<a href="https://openlibrary.org" target="_blank" rel="noopener" className="font-bold text-amethyst underline">{tx("Open Library")}</a>{tx(". Health information is based on the NHS, ACOG, WHO, Mayo Clinic and the FDA.")}</li>
          </ul><p className="text-[12px] text-muted mt-1.5">{tx("Thank you to every photographer and illustrator.")}</p>
        </div>
      </Disclosure>
      <p className="flex items-center justify-center gap-1.5 text-[12px] text-muted mt-1"><HeartHandshake size={14} />{tx("Softflow {0} · made with care", [pkg.version])}</p>
    </div>
    <AnimatePresence>{msg && <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-28 left-4 right-4 max-w-[398px] mx-auto glass !bg-white/95 text-plum font-bold text-xs rounded-full px-4 py-3 z-50 text-center">{msg}</motion.div>}</AnimatePresence>
  </motion.div>
}
