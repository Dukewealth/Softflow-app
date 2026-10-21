import { tx, LANG } from '../i18n.js'
import { useEffect, useMemo, useState } from 'react'
import { track } from '../analytics'
import { motion } from 'framer-motion'
import { Check, Sparkles, Crown, Leaf, HeartPulse } from 'lucide-react'
import { Card, IconMark, Segmented, Tag, PrimaryButton, SecondaryButton, TINT, stagger, rise } from '../components/ui'
import { detectCountry, priceFor, fmtPrice, FEATURES } from '../pricing'
import { FLAGS } from '../flags'
import { entitlement, purchase } from '../billing'
const go = to => { history.pushState({ sfIn: 1 }, '', to); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0) }
const back = () => history.state?.sfIn ? history.back() : go('/')
const regionName = cc => { try { return new Intl.DisplayNames([LANG], { type: 'region' }).of(cc) } catch { return cc } }
// Plans & prices. While payments are off (FLAGS.payments), prices are shown as "coming soon" and nothing can be bought.
export default function Plans() {
  const [period, setPeriod] = useState('month')
  useEffect(() => { track('plans_viewed') }, [])
  const cc = useMemo(() => detectCountry({ langs: [].concat(navigator.languages || navigator.language || []) }), [])
  const p = useMemo(() => priceFor(cc), [cc]), cur = entitlement()
  const money = n => fmtPrice(n, p.currency, LANG, cc)
  const plans = [
    { k: 'free', I: Leaf, tint: TINT.sage, name: tx("Free"), price: money(0), note: tx("Always free"), feats: FEATURES.free },
    { k: 'plus', I: Sparkles, tint: TINT.lav, name: tx("Plus"), price: money(p.plus[period]), note: period === 'year' ? tx("{0} a month, billed yearly", [money(Math.round(p.plus.year / 12 * 100) / 100)]) : tx("a month"), feats: FEATURES.plus, tag: tx("Most loved") },
    { k: 'pro', I: Crown, tint: TINT.pink, name: tx("Pro"), price: money(p.pro[period]), note: period === 'year' ? tx("{0} a month, billed yearly", [money(Math.round(p.pro.year / 12 * 100) / 100)]) : tx("a month"), feats: FEATURES.pro },
  ]
  const [msg, setMsg] = useState('')
  const buy = async k => { try { await purchase(k, period) } catch (e) { setMsg(e.message === 'payments-off' ? tx("Paid plans aren’t open yet. Everything is free for now.") : tx("That didn’t go through. Nothing was charged.")) } }
  return <motion.div variants={stagger} initial="hidden" animate="show">
    <header><button onClick={back} className="text-xs font-semibold text-amethyst min-h-[44px]">{tx("← Back to Softflow")}</button>
      <h1 className="text-[28px] font-extrabold text-plum tracking-tight leading-tight">{tx("Plans that grow with you")}</h1>
      <p className="text-sm text-muted">{tx("Softflow is free to start, and the free plan has everything you need to track and care for your cycle.")}</p></header>
    {!FLAGS.payments && <motion.p variants={rise} role="note" className="mt-3 text-[12px] text-plum leading-snug rounded-2xl p-3" style={{ background: TINT.sand }}><b>{tx("Coming soon.")}</b>{" "}{tx("Paid plans aren’t open yet. Everything in Softflow is free while we’re testing, and nothing will be charged.")}</motion.p>}
    <Segmented className="mt-4" label={tx("Billing period")} group="bill" value={period} onChange={setPeriod} tabs={[['month', tx("Monthly")], ['year', tx("Yearly · 2 months free")]]} />
    <div id="bill-panel" className="flex flex-col gap-3 mt-3 tab:grid tab:grid-cols-3 tab:items-stretch">
      {plans.map(pl => <Card key={pl.k} className="p-4 flex flex-col">
        <div className="flex items-center gap-3"><IconMark tint={pl.tint}><pl.I size={22} className="text-amethyst" /></IconMark>
          <div className="flex-1 min-w-0"><p className="font-extrabold text-plum text-[17px] leading-tight">{pl.name}</p>{pl.k === cur && <p className="text-[11px] text-muted">{tx("Your plan")}</p>}</div>{pl.tag && <Tag>{pl.tag}</Tag>}</div>
        <p className="mt-3"><span className="text-[26px] font-extrabold text-plum tracking-tight">{pl.price}</span>{" "}<span className="text-[12px] text-muted">{pl.k === 'free' ? '' : period === 'year' ? tx("a year") : ''}</span></p>
        <p className="text-[12px] text-muted">{pl.note}</p>
        <ul className="mt-3 space-y-1.5 flex-1">{pl.feats.map(f => <li key={f} className="flex gap-2 text-[13px] text-plum leading-snug"><Check size={16} className="text-[#15803D] shrink-0 mt-0.5" aria-hidden />{tx(f)}</li>)}</ul>
        <div className="mt-4">{pl.k === 'free' ? <SecondaryButton className="w-full" disabled>{cur === 'free' ? tx("You’re on Free") : tx("Free")}</SecondaryButton>
          : <PrimaryButton className="w-full" disabled={!FLAGS.payments} onClick={() => buy(pl.k)}>{FLAGS.payments ? tx("Choose {0}", [pl.name]) : tx("Coming soon")}</PrimaryButton>}</div>
      </Card>)}
    </div>
    {msg && <p role="status" className="text-[12px] text-plum mt-3 text-center">{msg}</p>}
    <motion.div variants={rise} className="mt-4 flex flex-col gap-2.5 tab:grid tab:grid-cols-2">
      <Card className="p-4 flex gap-3"><IconMark tint={TINT.pink}><HeartPulse size={22} className="text-amethyst" /></IconMark><div><p className="font-bold text-plum text-sm">{tx("Health information is always free")}</p><p className="text-[12px] text-muted mt-1 leading-relaxed">{tx("Relief guides, period lessons, the breast self-check, warning signs and reminders will never be behind a payment.")}</p></div></Card>
      <Card className="p-4 flex gap-3"><IconMark tint={TINT.sage}><Check size={22} className="text-[#15803D]" /></IconMark><div><p className="font-bold text-plum text-sm">{tx("Fair and simple")}</p><p className="text-[12px] text-muted mt-1 leading-relaxed">{tx("Prices shown for {0} in {1}. No hidden fees, cancel anytime in your store settings, and the store confirms the final price before you pay.", [regionName(cc), p.currency])}</p></div></Card>
    </motion.div>
  </motion.div>
}
