import { tx } from '../i18n.js'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { Card, IconMark, TINT } from './ui'
const KEYS = ['sf-cycle', 'sf-ov-logs', 'sf-badges', 'sf-day', 'sf-reminder', 'sf-exam-done', 'sf-install-dismissed', 'sf-profile', 'sf-period-reminder', 'sf-period-notified', 'sf-backup-at']
export function DeleteData() {
  const [step, setStep] = useState(0)
  const wipe = async () => { Object.keys(localStorage).filter(k => k.startsWith('sf-') || KEYS.includes(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.clear()
    try { navigator.vibrate?.(20) } catch {}; setStep(2); setTimeout(() => location.assign('/'), 1400) }
  return <Card className="p-4">
    <div className="flex gap-3"><IconMark tint={TINT.pink}><Trash2 size={22} className="text-[#C2416B]" /></IconMark>
      <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Delete all my data")}</p><p className="text-[12px] text-muted mt-0.5">{tx("Removes every period, ovulation, sign, note, badge and setting from this device. This can’t be undone.")}</p></div></div>
    <AnimatePresence mode="wait">
      {step === 0 && <motion.button key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStep(1)} className="mt-3 w-full h-12 rounded-full bg-white/80 border border-white text-[#C2416B] font-bold text-sm">{tx("Delete all my data")}</motion.button>}
      {step === 1 && <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => setStep(0)} className="h-12 rounded-full bg-white/80 border border-white text-plum font-bold text-sm">{tx("Keep my data")}</button>
        <button onClick={wipe} className="h-12 rounded-full bg-[#C2416B] text-white font-bold text-sm">{tx("Yes, delete")}</button></motion.div>}
      {step === 2 && <motion.p key="c" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-[13px] font-semibold text-plum text-center">{tx("All cleared, love. A fresh start 💜")}</motion.p>}
    </AnimatePresence>
  </Card>
}
