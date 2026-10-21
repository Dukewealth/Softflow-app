import { motion } from 'framer-motion'
import { useState } from 'react'
import { HELP } from '../helpFaq'
import { LifeBuoy, Bell, DatabaseBackup, Smartphone, Download, Mail, Scale, Stethoscope, HeartHandshake, ShieldCheck, FileText, RefreshCw, ArrowUpRight, MessageCircleQuestion } from 'lucide-react'
import { Card, SectionHeader, IconMark, Disclosure, TINT, stagger, rise } from '../components/ui'
import { SUPPORT_EMAIL } from '../components/brand'
const go = to => { history.pushState({ sfIn: 1 }, '', to); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0) }
const back = () => history.state?.sfIn ? history.back() : go('/')
const Item = ({ I, t, h, b }) => <Card className="p-4 flex gap-3"><IconMark tint={t}><I size={22} className="text-amethyst" /></IconMark><div><p className="font-bold text-plum text-sm">{h}</p><div className="text-[12px] text-muted mt-1 leading-relaxed">{b}</div></div></Card>
export const DocLink = ({ to, I, t, h, sub }) => <motion.a variants={rise} whileTap={{ scale: .98 }} href={to} onClick={e => { e.preventDefault(); go(to) }} className="block">
  <Card className="p-4 flex items-center gap-3"><IconMark tint={t}><I size={22} className="text-amethyst" /></IconMark><div className="flex-1"><p className="font-bold text-plum text-sm">{h}</p><p className="text-[12px] text-muted">{sub}</p></div>
    <span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span></Card></motion.a>
const Page = ({ title, sub, items, children }) => <motion.div variants={stagger} initial="hidden" animate="show">
  <header><button onClick={back} className="text-xs font-semibold text-amethyst min-h-[44px]">← Back to Softflow</button>
    <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{title}</h1>
    <p className="text-sm text-muted">{sub}</p></header>
  <div className="flex flex-col gap-2.5 mt-4 tab:grid tab:grid-cols-2 tab:items-start">{items.map(x => <Item key={x.h} {...x} />)}</div>
  {children}
</motion.div>

const FAQ = [
  { I: Smartphone, t: TINT.lav, h: 'Where is my data?', b: 'Only on your phone. Softflow has no account and no server, so we can’t see, recover or reset your logs for you.' },
  { I: DatabaseBackup, t: TINT.sage, h: 'Moving to a new phone', b: 'Open Profile → “Back up my data” to save a file. On the new phone, open Profile → “Restore from backup” and pick that file.' },
  { I: Bell, t: TINT.sand, h: 'Reminders don’t arrive', b: 'Turn the reminder on in Profile and allow notifications when asked. If you said no before, allow Softflow under your phone’s Settings → Notifications. Reminders are planned from your last logged period, so keep it up to date.' },
  { I: RefreshCw, t: TINT.pink, h: 'My prediction looks off', b: 'Check your cycle and period length in Profile, and log your latest period start. Predictions are estimates and get closer as you log more cycles.' },
  { I: Download, t: TINT.lav, h: 'Free books won’t open', b: 'The free classics are bundled with Softflow. If one won’t open, close and reopen the app; covers for other books need an internet connection.' },
]
export function Support() {
  return <Page title="Help & support" sub="Quick answers, and how to reach us." items={FAQ}>
    <div className="flex flex-col gap-2.5 mt-2.5"><DocLink to="/help" I={MessageCircleQuestion} t={TINT.sage} h="All questions & answers" sub="Getting started, predictions, reminders and your data" /></div>
    <SectionHeader title="Still stuck?" />
    <div className="flex flex-col gap-2.5">
      {SUPPORT_EMAIL ? <motion.a variants={rise} whileTap={{ scale: .98 }} href={`mailto:${SUPPORT_EMAIL}?subject=Softflow%20help`} className="block">
        <Card className="p-4 flex items-center gap-3"><IconMark tint={TINT.pink}><Mail size={22} className="text-amethyst" /></IconMark><div className="flex-1"><p className="font-bold text-plum text-sm">Write to us</p><p className="text-[12px] text-muted">{SUPPORT_EMAIL} · we reply within 2–3 days</p></div>
          <span className="w-11 h-11 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 shrink-0"><ArrowUpRight size={16} /></span></Card></motion.a>
        : <Item I={LifeBuoy} t={TINT.pink} h="Write to us" b="Our help inbox is opening soon. Please never send health logs by email; we don’t need them to help you." />}
      <DocLink to="/privacy" I={ShieldCheck} t={TINT.sage} h="Privacy & your data" sub="What stays on your phone, and why" />
      <DocLink to="/terms" I={FileText} t={TINT.sand} h="Terms of use" sub="The short, plain-words version" />
    </div>
  </Page>
}

const TERMS = [
  { I: HeartHandshake, t: TINT.lav, h: 'Using Softflow', b: 'Softflow is free to use for personal cycle tracking, self-care and learning. Please use it kindly and lawfully, and don’t try to copy, resell or misuse the app.' },
  { I: Stethoscope, t: TINT.pink, h: 'Not medical advice', b: 'Softflow offers general education and estimates. It is not a medical device, does not diagnose or treat anything, and is not a form of contraception or fertility planning. If something feels wrong, or you notice a breast change, please see a healthcare provider. In an emergency, call your local emergency number.' },
  { I: Smartphone, t: TINT.sage, h: 'Your data, your responsibility', b: 'Everything you log stays on your device. Because we never hold a copy, keep your own backups. We can’t restore data that was deleted or lost with a phone.' },
  { I: FileText, t: TINT.sand, h: 'Content & credits', b: 'Photos are used under the Unsplash and Pexels licenses; exam drawings are public-domain NCI illustrations plus one CC BY 3.0 diagram; free books come from Standard Ebooks (CC0) and Project Gutenberg. Book suggestions link to Open Library and are not endorsements or sponsored.' },
  { I: Scale, t: TINT.lav, h: 'No warranty', b: 'Softflow is provided “as is”. We work hard to keep it accurate and available, but to the extent the law allows we aren’t liable for decisions made from its estimates or for lost data.' },
  { I: RefreshCw, t: TINT.pink, h: 'Changes', b: 'We may update Softflow and these terms. The date below shows the latest version; continuing to use the app means you accept it. Last updated October 2026.' },
]
export function Terms() {
  return <Page title="Terms of use" sub="Short, honest and in plain words." items={TERMS}>
    <SectionHeader title="More" />
    <div className="flex flex-col gap-2.5">
      <DocLink to="/privacy" I={ShieldCheck} t={TINT.sage} h="Privacy & your data" sub="What stays on your phone, and why" />
      <DocLink to="/support" I={LifeBuoy} t={TINT.lav} h="Help & support" sub="Quick answers, and how to reach us" />
    </div>
  </Page>
}

const TINTS = [TINT.lav, TINT.pink, TINT.sage, TINT.sand]
const Q = ({ q, a, t }) => { const [open, setOpen] = useState(false)
  return <Disclosure title={q} icon={<IconMark tint={t}><MessageCircleQuestion size={22} className="text-amethyst" /></IconMark>} open={open} setOpen={setOpen}>
    <p className="text-[13px] text-muted leading-relaxed px-4 pb-4">{a}</p></Disclosure> }
export function Help() {
  return <Page title="Help & FAQ" sub="Gentle answers to the questions we hear most." items={[]}>
    {HELP.map((g, gi) => <section key={g.g}><SectionHeader title={g.g} />
      <div className="flex flex-col gap-2.5 tab:grid tab:grid-cols-2 tab:items-start">{g.qs.map(([q, a]) => <Q key={q} q={q} a={a} t={TINTS[gi % 4]} />)}</div></section>)}
    <SectionHeader title="Still stuck?" />
    <div className="flex flex-col gap-2.5">
      <DocLink to="/support" I={LifeBuoy} t={TINT.lav} h="Help & support" sub="How to reach us" />
      <DocLink to="/privacy" I={ShieldCheck} t={TINT.sage} h="Privacy & your data" sub="What stays on your phone, and why" />
    </div>
  </Page>
}
