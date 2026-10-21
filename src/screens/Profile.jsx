import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pencil, Check, Minus, Plus, CalendarHeart, Droplet, BellRing, BellPlus, HeartHandshake, ShieldCheck, Stethoscope, Image as ImageIcon, ArrowUpRight, LifeBuoy, DatabaseBackup, MessageCircleQuestion } from 'lucide-react'
import { Card, SectionHeader, StatTile, IconMark, Disclosure, TINT, stagger, rise } from '../components/ui'
import { BackupData, RestoreData } from '../components/Backup'
import { DeleteData } from '../components/DeleteData'
import { useCycle, fmt, parseKey, SIGNS } from '../cycle'
import { IMG } from '../data'
import pkg from '../../package.json'

import { AvatarPicker, useAvatar, setAvatar } from '../avatar'
import { DailyNotesCard } from '../notifyClient'
import { InstallRow } from '../components/InstallKit'
import { isNative, askNotifyNative, shareNative } from '../native'
export const nav = to => { history.pushState({ sfIn: 1 }, '', to); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0) }
const Row = ({ icon, tint, title, sub, right }) => <Card className="p-3.5 flex items-center gap-3"><IconMark tint={tint}>{icon}</IconMark>
  <div className="flex-1 min-w-0"><p className="font-bold text-plum text-sm">{title}</p>{sub && <p className="text-[12px] text-muted leading-snug">{sub}</p>}</div>{right}</Card>
const LinkRow = ({ to, ...p }) => <motion.a variants={rise} whileTap={{ scale: .98 }} href={to} onClick={e => { e.preventDefault(); nav(to) }} className="block"><Row {...p} right={<span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span>} /></motion.a>
export const Toggle = ({ on, onClick, label }) => <motion.button whileTap={{ scale: .95 }} onClick={onClick} aria-pressed={on} className={`h-10 px-4 rounded-full text-xs font-bold shrink-0 ${on ? 'bg-[#D7F2E1] text-plum' : 'bg-amethyst text-white shadow-md shadow-violet-300'}`}>{on ? 'On' : 'Turn on'}<span className="sr-only"> · {label}</span></motion.button>
export function Stepper({ value, min, max, onChange, unit, label }) {
  const b = 'w-11 h-11 rounded-full bg-white/80 border border-white text-plum grid place-items-center disabled:opacity-30'
  return <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label={label}>
    <motion.button whileTap={{ scale: .9 }} className={b} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Shorter ${label}`}><Minus size={16} /></motion.button>
    <p className="w-12 text-center leading-none" aria-live="polite"><span className="block text-[17px] font-extrabold text-plum">{value}</span><span className="text-[10px] text-muted">{unit}</span></p>
    <motion.button whileTap={{ scale: .9 }} className={b} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`Longer ${label}`}><Plus size={16} /></motion.button></div>
}
export async function askNotify() { if (isNative) { try { return await askNotifyNative() } catch { return false } } if (!('Notification' in window)) return false; let p = Notification.permission
  if (p === 'default') { try { p = await Notification.requestPermission() } catch {} } return p === 'granted' }

export default function Profile({ go }) {
  const { profile, setProfile, c, periods, ovulations, signs } = useCycle()
  const [editing, setEditing] = useState(false); const [draft, setDraft] = useState(profile.name); const [msg, setMsg] = useState('')
  const saveName = () => { const n = draft.trim().replace(/\s+/g, ' ').slice(0, 24); if (n) { setProfile({ name: n }); try { localStorage.setItem('sf-name-set', '1') } catch {} } else setDraft(profile.name); setEditing(false) }
  const stats = useMemo(() => { let badges = []; try { badges = JSON.parse(localStorage.getItem('sf-badges') || '[]') } catch {}
    const days = new Set([...c.logged.keys(), ...ovulations.map(o => o.date), ...Object.keys(signs).filter(k => signs[k].length)])
    const petals = Object.values(signs).flat().reduce((a, k) => a + (SIGNS.find(s => s.k === k)?.pts || 0), 0) + badges.length * 5
    return { days: days.size, periods: periods.length, petals } }, [c, periods, ovulations, signs])
  const last = c.periods.at(-1)
  const few = c.lens.length < 2
  const toggle = async (k, text) => { const next = !profile[k]; setProfile({ [k]: next }); if (!next) return say('Reminder turned off')
    const ok = await askNotify(); say(ok ? text : text + ' (shown in the app)') }
  const photo = useAvatar(); const [credits, setCredits] = useState(false); const [dataMore, setDataMore] = useState(false)
  const say = m => { setMsg(m); clearTimeout(say.t); say.t = setTimeout(() => setMsg(''), 2600) }
  return <motion.div variants={stagger} initial="hidden" animate="show">
    <header><div><p className="text-xs text-muted">Just for you</p><h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">Your profile</h1></div></header>

    <Card className="p-4 mt-4 overflow-hidden relative" style={{ background: 'linear-gradient(135deg,#E4D8FFcc,#F5CFF0b3)' }}>
      <div className="flex items-center gap-4">
        <AvatarPicker compact size={80} onSay={say} />
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            {editing ? <motion.form key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={e => { e.preventDefault(); saveName() }} className="flex items-center gap-1.5">
              <input autoFocus value={draft} maxLength={24} onChange={e => setDraft(e.target.value)} onBlur={saveName} aria-label="Your name" className="min-w-0 flex-1 h-11 px-3.5 rounded-2xl bg-white/90 border border-white text-plum font-extrabold text-[17px] outline-none focus:ring-2 focus:ring-amethyst" />
              <button type="submit" onMouseDown={e => e.preventDefault()} aria-label="Save name" className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shrink-0"><Check size={18} /></button></motion.form>
              : <motion.button key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setDraft(profile.name); setEditing(true) }} aria-label={profile.name ? `Edit your name, ${profile.name}` : 'Add your name'} className="flex items-center gap-2 min-h-[44px] text-left">
                <span className="text-[22px] font-extrabold text-plum leading-tight truncate">{profile.name || 'Add your name'}</span><span className="w-8 h-8 rounded-full bg-white/80 grid place-items-center text-amethyst shrink-0"><Pencil size={14} /></span></motion.button>}
          </AnimatePresence>
          <p className="text-[13px] text-muted leading-snug">Your space, your rhythm. Everything here stays with you 💜</p>
          {photo && <button onClick={() => { setAvatar(''); say('Photo removed. Your initial is back.') }} className="text-[12px] font-bold text-amethyst underline underline-offset-2 min-h-[32px]">Remove photo</button>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">
        <StatTile tint="#FFFFFF" value={stats.days} label="days tracked" />
        <StatTile tint="#FFFFFF" value={stats.periods} label={stats.periods === 1 ? 'period logged' : 'periods logged'} />
        <StatTile tint="#FFFFFF" value={`🌸 ${stats.petals}`} label="petals earned" />
      </div>
    </Card>

    <SectionHeader title="Your cycle" sub={few ? 'Used for predictions until you’ve logged a few cycles.' : `Your logs now guide predictions (average ${c.len} days).`} />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
      <Row tint={TINT.lav} icon={<CalendarHeart size={22} className="text-amethyst" />} title="Cycle length" sub={few ? 'Most cycles are 21–35 days' : `Logged average: ${c.len} days`}
        right={<Stepper label="cycle length" unit="days" value={profile.cycleLen} min={21} max={45} onChange={v => setProfile({ cycleLen: v })} />} />
      <Row tint={TINT.pink} icon={<Droplet size={22} className="text-[#C2416B]" />} title="Period length" sub="Usually 3–7 days"
        right={<Stepper label="period length" unit="days" value={profile.periodLen} min={2} max={10} onChange={v => setProfile({ periodLen: v })} />} />
      <motion.button variants={rise} whileTap={{ scale: .98 }} onClick={() => go('rhythm')} className="text-left"><Row tint={TINT.sage} icon={<CalendarHeart size={22} className="text-[#15803D]" />} title={last ? `Last period: ${fmt(parseKey(last.start), { month: 'long', day: 'numeric' })}` : 'No period logged yet'} sub={last ? `Next one expected around ${fmt(c.nextPeriod)}` : 'Log one in Cycle when it comes'}
        right={<span className="text-xs font-bold text-amethyst shrink-0 min-h-[44px] flex items-center">Edit in Cycle →</span>} /></motion.button>
    </div>

    <SectionHeader title="Reminders" sub="Gentle nudges, sent from your phone, never from a server." />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
      <Row tint={TINT.sand} icon={profile.examReminder ? <BellRing size={22} className="text-amethyst" /> : <BellPlus size={22} className="text-amethyst" />} title="Breast check reminder" sub={profile.examReminder ? 'On · 3–5 days after your period' : 'A gentle nudge each month'}
        right={<Toggle label="Breast check reminder" on={profile.examReminder} onClick={() => toggle('examReminder', 'We’ll gently remind you 3–5 days after your period')} />} />
      <Row tint={TINT.pink} icon={<Droplet size={22} className="text-[#C2416B]" />} title="Period coming" sub={profile.periodReminder ? 'On · about 2 days before' : 'A heads-up about 2 days before'}
        right={<Toggle label="Period coming reminder" on={profile.periodReminder} onClick={() => toggle('periodReminder', 'We’ll let you know about 2 days before')} />} />
      <Row tint={TINT.lav} icon={<CalendarHeart size={22} className="text-amethyst" />} title="Fertile window" sub={profile.ovulationReminder ? 'On · the day it may begin' : 'A note when your fertile window may begin'}
        right={<Toggle label="Fertile window reminder" on={profile.ovulationReminder} onClick={() => toggle('ovulationReminder', 'We’ll let you know when your fertile window may begin')} />} />
      <DailyNotesCard say={say} />
      <p className="text-[12px] text-muted px-1 leading-relaxed">{isNative ? 'Reminders are scheduled on this phone, even when Softflow is closed. Nothing is sent to a server.' : 'Honest note: on the web, reminders work while Softflow is open or installed on your home screen. The Softflow app can remind you even when it’s closed.'}</p>
    </div>

    <SectionHeader title="Your data" sub="Back it up, bring it back, or start fresh." />
    <div id="backup" className="flex flex-col gap-2.5 scroll-mt-6 tab:grid tab:grid-cols-2 tab:items-start"><BackupData />
      <Disclosure title="Restore or start fresh" sub="Bring back a backup file, or delete everything" icon={<IconMark tint={TINT.lav}><DatabaseBackup size={22} className="text-amethyst" /></IconMark>} open={dataMore} setOpen={setDataMore}>
        <motion.div variants={stagger} initial="hidden" animate="show" className="flex flex-col gap-2.5 px-3 pb-3"><RestoreData /><DeleteData /></motion.div></Disclosure></div>

    <SectionHeader title="Privacy & about" />
    <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">
    <LinkRow to="/privacy" tint={TINT.sage} icon={<ShieldCheck size={22} className="text-[#15803D]" />} title="Your data stays on your phone" sub="No accounts, no tracking. Read the full privacy note." />
    <LinkRow to="/help" tint={TINT.lav} icon={<MessageCircleQuestion size={22} className="text-amethyst" />} title="Help & FAQ" sub="Answers about logging, predictions, reminders and backups" />
    <LinkRow to="/support" tint={TINT.sand} icon={<LifeBuoy size={22} className="text-amethyst" />} title="Support & terms" sub="How to reach us, and the terms of use" />
      {!isNative && <InstallRow />}
      {isNative ? <motion.button variants={rise} whileTap={{ scale: .98 }} onClick={() => shareNative({ title: 'Softflow', text: 'A gentle cycle & wellness companion. Come join me 💜', url: 'https://softflow-olive.vercel.app' })} className="block w-full text-left"><Row tint={TINT.lav} icon={<img src="/icon-192.png" alt="" width="40" height="40" className="w-10 h-10 rounded-xl" />} title="Share Softflow with her" sub="Send it to the women you love" right={<span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span>} /></motion.button>
        : <LinkRow to="/install" tint={TINT.lav} icon={<img src="/icon-192.png" alt="" width="40" height="40" className="w-10 h-10 rounded-xl" />} title="Share Softflow with her" sub="Install on your home screen, or share the QR and steps for iPhone and Android" />}
      <Disclosure title="Medical note & credits" sub="Not medical advice · photos, drawings and sources" icon={<IconMark tint={TINT.pink}><ImageIcon size={22} className="text-amethyst" /></IconMark>} open={credits} setOpen={setCredits}>
        <div className="px-4 pb-4">
          <p className="text-[12px] text-plum leading-snug rounded-2xl p-3" style={{ background: TINT.sand }}><b>Not medical advice.</b> Softflow is gentle education, not a diagnosis or contraception. Talk with your healthcare provider about your health.</p>
          <ul className="text-[12px] text-muted leading-snug mt-1 space-y-1.5">
            <li>Lifestyle photos from <a href="https://unsplash.com/?utm_source=softflow&utm_medium=referral" target="_blank" rel="noopener" className="font-bold text-amethyst underline">Unsplash</a> (Unsplash License).</li>
            <li>Care photos from <a href="https://www.pexels.com" target="_blank" rel="noopener" className="font-bold text-amethyst underline">Pexels</a> (Pexels License): Sora Shimazaki, Kindel Media, RDNE Stock project, Andrea Piacquadio, Wagner Santos, Artem Podrez, Arina Krasnikova, Ketut Subiyanto.</li>
            <li>Breast self-exam drawings: National Cancer Institute, public domain, via Wikimedia Commons.</li>
            <li>Exam patterns: <a href="https://commons.wikimedia.org/wiki/File:Blausen_0144_BreastSelfExam_3Methods.png" target="_blank" rel="noopener" className="font-bold text-amethyst underline">Blausen Medical</a>, CC BY 3.0.</li>
            <li>Cycle diagram: <a href="https://commons.wikimedia.org/wiki/File:MenstrualCycle2_en.svg" target="_blank" rel="noopener" className="font-bold text-amethyst underline">Isometrik</a>, CC BY-SA 3.0. Period lesson photos: Letícia Alvares, Kaboompics, Anna Tarazevich, Alesia Kozik, Blue Bird, Andrea Piacquadio, Liza Summer, Cedric Fauntleroy. Haven photos: José Cango, Kaboompics (Pexels).</li>
            <li>Free classics from Standard Ebooks (CC0) and Project Gutenberg (public domain in the USA). Book covers from <a href="https://openlibrary.org" target="_blank" rel="noopener" className="font-bold text-amethyst underline">Open Library</a>. Health information is based on the NHS, ACOG, WHO, Mayo Clinic and the FDA.</li>
          </ul><p className="text-[12px] text-muted mt-1.5">Thank you to every photographer and illustrator.</p>
        </div>
      </Disclosure>
      <p className="flex items-center justify-center gap-1.5 text-[12px] text-muted mt-1"><HeartHandshake size={14} />Softflow {pkg.version} · made with care</p>
    </div>
    <AnimatePresence>{msg && <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-28 left-4 right-4 max-w-[398px] mx-auto glass !bg-white/95 text-plum font-bold text-xs rounded-full px-4 py-3 z-50 text-center">{msg}</motion.div>}</AnimatePresence>
  </motion.div>
}
