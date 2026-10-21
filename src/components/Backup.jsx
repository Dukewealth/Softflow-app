import { tx } from '../i18n.js'
import { isNative, saveFileNative } from '../native'
import { normalize } from '../cycle'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, Upload, CloudOff } from 'lucide-react'
import { Card, IconMark, PrimaryButton, TINT } from './ui'
import { keyOf } from '../cycle'

const sfKeys = () => Object.keys(localStorage).filter(k => k.startsWith('sf-'))
const counts = data => { let c = {}; try { c = JSON.parse(data['sf-cycle'] || '{}') } catch {}
  return { periods: (c.periods || []).length, ovulations: (c.ovulations || []).length, signs: Object.keys(c.signs || {}).length, settings: Object.keys(data).filter(k => k !== 'sf-cycle').length } }
export const logCount = () => { const c = counts({ 'sf-cycle': localStorage.getItem('sf-cycle') }); return c.periods + c.ovulations + c.signs }
export const backedUp = () => !!localStorage.getItem('sf-backup-at')

export function makeBackup() {
  const data = {}; sfKeys().filter(k => k !== 'sf-backup-at').forEach(k => { data[k] = localStorage.getItem(k) })
  return { app: 'softflow', version: 1, exportedAt: new Date().toISOString(), data }
}
export const MAX_BACKUP = 5 * 1024 * 1024
export function validate(obj) {
  if (!obj || obj.app !== 'softflow' || typeof obj.data !== 'object' || !obj.data) throw new Error(tx("This doesn’t look like a Softflow backup."))
  const data = {}; for (const [k, v] of Object.entries(obj.data).slice(0, 200))
    if (/^sf-[a-z0-9-]{1,40}$/.test(k) && typeof v === 'string' && v.length <= (k === 'sf-avatar' ? 400_000 : 2_000_000)) data[k] = v
  // the profile photo must be a small inline JPEG/PNG/WebP image, nothing else
  if (data['sf-avatar'] && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(data['sf-avatar'])) delete data['sf-avatar']
  // settings that must be JSON objects/arrays are parsed once so damaged values are dropped, not stored
  for (const k of ['sf-profile', 'sf-badges', 'sf-affirm', 'sf-plan', 'sf-habits', 'sf-focus', 'sf-read', 'sf-list', 'sf-reader', 'sf-notify']) if (data[k] != null) { try { const x = JSON.parse(data[k]); if (x === null || typeof x !== 'object') delete data[k] } catch { delete data[k] } }
  if (data['sf-cycle']) { let c; try { c = JSON.parse(data['sf-cycle']) } catch { throw new Error(tx("The cycle data in this file is damaged.")) }
    if (!c || typeof c !== 'object' || !Array.isArray(c.periods || []) || !Array.isArray(c.ovulations || [])) throw new Error(tx("The cycle data in this file is damaged."))
    // fill in missing lists (symptoms, signs) and drop entries without a valid date
    data['sf-cycle'] = JSON.stringify(normalize(c)) }
  if (!Object.keys(data).length) throw new Error(tx("This backup is empty."))
  return data
}
const uniq = (arr, key) => { const m = new Map(); arr.forEach(x => m.set(key(x), x)); return [...m.values()] }
export function restore(data, mode) {
  if (mode === 'replace') { sfKeys().forEach(k => localStorage.removeItem(k)); Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, v)); return }
  for (const [k, v] of Object.entries(data)) {
    if (k === 'sf-cycle' && localStorage.getItem(k)) {
      const a = JSON.parse(localStorage.getItem(k)), b = JSON.parse(v)
      const merged = { ...a, periods: uniq([...(a.periods || []), ...(b.periods || [])], p => p.start), ovulations: uniq([...(a.ovulations || []), ...(b.ovulations || [])], o => o.date), signs: { ...(b.signs || {}), ...(a.signs || {}) } }
      localStorage.setItem(k, JSON.stringify(normalize(merged)))
    } else if (localStorage.getItem(k) == null) localStorage.setItem(k, v)
  }
}

const Btn = ({ className = '', ...p }) => <motion.button whileTap={{ scale: .97 }} {...p} className={`h-12 rounded-full bg-white/80 border border-white text-plum font-bold text-sm ${className}`} />
const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }

export function BackupData() {
  const [msg, setMsg] = useState('')
  const go = async () => {
    const b = makeBackup(), name = `softflow-backup-${keyOf()}.json`
    const file = new File([JSON.stringify(b, null, 2)], name, { type: 'application/json' })
    let shared = false
    if (isNative) { try { await saveFileNative(name, JSON.stringify(b, null, 2)); shared = true } catch (e) { if (/cancel/i.test(e?.message || '')) return } }
    if (!shared) try { if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { await navigator.share({ files: [file], title: tx("Softflow backup") }); shared = true } } catch (e) { if (e?.name === 'AbortError') return }
    if (!shared) { const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000) }
    localStorage.setItem('sf-backup-at', b.exportedAt); setMsg(tx("Saved {0}. Keep it somewhere safe, love.", [name]))
  }
  return <Card className="p-4">
    <div className="flex gap-3"><IconMark tint={TINT.sage}><Download size={22} className="text-amethyst" /></IconMark>
      <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Back up my data")}</p><p className="text-[12px] text-muted mt-0.5">{tx("Saves a small file with all your logs and settings. Keep it in Files, Drive or your email so you can restore it later.")}</p></div></div>
    <PrimaryButton onClick={go} className="mt-3 w-full">{tx("Back up my data")}</PrimaryButton>
    {msg && <p role="status" className="mt-2 text-[12px] font-semibold text-plum text-center">{msg}</p>}
  </Card>
}

export function RestoreData() {
  const ref = useRef(null); const [st, setSt] = useState({ step: 0 })
  const pick = async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
    if (f.size > MAX_BACKUP) return setSt({ step: 0, err: tx("That file is too large to be a Softflow backup (over 5 MB).") })
    if (f.type && !/json|text|octet-stream/.test(f.type)) return setSt({ step: 0, err: tx("Please pick the .json backup file Softflow saved.") })
    try { const data = validate(JSON.parse(await f.text())); setSt({ step: 1, data, c: counts(data), name: f.name }) } catch (err) { setSt({ step: 0, err: err instanceof SyntaxError ? tx("This file isn’t a readable backup.") : err.message }) } }
  const apply = mode => { restore(st.data, mode); setSt({ step: 2 }); setTimeout(() => location.assign('/'), 1200) }
  return <Card className="p-4">
    <div className="flex gap-3"><IconMark tint={TINT.lav}><Upload size={22} className="text-amethyst" /></IconMark>
      <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Restore from backup")}</p><p className="text-[12px] text-muted mt-0.5">{tx("Choose a Softflow backup file. You’ll see what’s inside before anything changes.")}</p></div></div>
    <input ref={ref} type="file" accept="application/json,.json" className="hidden" aria-label={tx("Choose a backup file")} onChange={pick} />
    <AnimatePresence mode="wait">
      {st.step === 0 && <motion.div key="a" {...fade}><Btn onClick={() => ref.current.click()} className="mt-3 w-full">{tx("Choose backup file")}</Btn>
        {st.err && <p role="alert" className="mt-2 text-[12px] font-semibold text-[#B0305A] text-center">{st.err}</p>}</motion.div>}
      {st.step === 1 && <motion.div key="b" {...fade} className="mt-3">
        <div className="rounded-2xl bg-white/70 p-3 text-[12px] text-plum"><p className="font-bold truncate">{st.name}</p>
          <p className="mt-1">{tx("{0} periods · {1} ovulations · {2} days of signs · {3} settings", [st.c.periods, st.c.ovulations, st.c.signs, st.c.settings])}</p></div>
        <p className="text-[12px] text-muted mt-2"><b className="text-plum">{tx("Merge")}</b>{" "}{tx("adds these to what’s on this phone.")}{" "}<b className="text-plum">{tx("Replace")}</b>{" "}{tx("swaps everything for the backup.")}</p>
        <div className="mt-2 grid grid-cols-2 gap-2"><Btn onClick={() => apply('merge')}>{tx("Merge")}</Btn><PrimaryButton onClick={() => apply('replace')}>{tx("Replace")}</PrimaryButton></div>
        <button onClick={() => setSt({ step: 0 })} className="mt-1 w-full min-h-[44px] text-xs font-semibold text-muted">{tx("Cancel")}</button></motion.div>}
      {st.step === 2 && <motion.p key="c" {...fade} role="status" className="mt-3 text-[13px] font-semibold text-plum text-center">{tx("Welcome back, love. Your data is restored 💜")}</motion.p>}
    </AnimatePresence>
  </Card>
}

export function BackupNudge({ onGo }) {
  const [hide, setHide] = useState(() => backedUp() || logCount() < 5 || !!sessionStorage.getItem('sf-nudge-off'))
  if (hide) return null
  return <Card className="p-4 mt-3 flex gap-3 items-center"><IconMark tint={TINT.sand}><CloudOff size={22} className="text-amethyst" /></IconMark>
    <div className="flex-1"><p className="font-bold text-plum text-sm">{tx("Keep your logs safe")}</p><p className="text-[12px] text-muted">{tx("They live only on this phone. A quick backup takes a second.")}</p>
      <div className="flex gap-3 mt-1"><button onClick={onGo} className="min-h-[44px] text-xs font-bold text-amethyst">{tx("Back up now")}</button>
        <button onClick={() => { sessionStorage.setItem('sf-nudge-off', '1'); setHide(true) }} className="min-h-[44px] text-xs font-semibold text-muted">{tx("Later")}</button></div></div></Card>
}
