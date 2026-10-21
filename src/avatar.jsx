import { tx } from './i18n.js'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { useCycle } from './cycle'

// Her own photo, kept only on this device (localStorage, ~256px JPEG)
const KEY = 'sf-avatar', EV = 'sf-avatar'
const read = () => { try { const v = localStorage.getItem(KEY) || ''; return /^data:image\/(jpeg|png|webp);base64,/.test(v) ? v : '' } catch { return '' } }
export const setAvatar = url => { try { url ? localStorage.setItem(KEY, url) : localStorage.removeItem(KEY) } catch {} dispatchEvent(new Event(EV)) }
export function useAvatar() {
  const [src, setSrc] = useState(read)
  useEffect(() => { const h = () => setSrc(read()); addEventListener(EV, h); addEventListener('storage', h); return () => { removeEventListener(EV, h); removeEventListener('storage', h) } }, [])
  return src
}
// square-crop and shrink so it fits comfortably in local storage
export const shrink = file => new Promise((ok, no) => {
  if (!/^image\/(jpeg|png|webp|gif|heic|heif|avif)$/i.test(file.type || '')) return no(new Error('type'))
  if (file.size > 20 * 1024 * 1024) return no(new Error('size'))
  const url = URL.createObjectURL(file), img = new Image()
  img.onload = () => { const s = Math.min(img.naturalWidth, img.naturalHeight), n = Math.min(320, s), c = document.createElement('canvas'); c.width = c.height = n
    c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, n, n); URL.revokeObjectURL(url)
    // always re-encoded as a fresh JPEG (drops metadata like location), and kept small
    const out = c.toDataURL('image/jpeg', .85); out.length < 400_000 ? ok(out) : no(new Error('size')) }
  img.onerror = () => { URL.revokeObjectURL(url); no(new Error('bad image')) }
  img.src = url })

// Photo, or a warm initial on the lavender-to-blush gradient
export function Avatar({ size = 48, ring = 'ring-[3px] ring-white', className = '', name: nm, src: s }) {
  const { profile } = useCycle(); const own = useAvatar(); const src = s ?? own; const name = (nm ?? profile.name ?? '').trim()
  const init = name ? [...name][0].toUpperCase() : ''
  return src ? <img src={src} alt="" width={size} height={size} decoding="async" className={`rounded-full object-cover shrink-0 ${ring} ${className}`} style={{ width: size, height: size }} />
    : <span aria-hidden className={`rounded-full grid place-items-center shrink-0 font-extrabold text-amethyst ${ring} ${className}`} style={{ width: size, height: size, fontSize: size * .44, background: 'linear-gradient(135deg,#E4D8FF,#F5CFF0)' }}>
      {init || <svg width={size * .46} height={size * .46} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5S5.5 9.6 5.5 14.4a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.5 12 2.5Z" /></svg>}</span>
}

// Upload from the gallery, or take a new picture (front camera on phones)
export function AvatarPicker({ size = 96, name, onSay = () => {}, compact }) {
  const src = useAvatar(); const up = useRef(null), cam = useRef(null); const [busy, setBusy] = useState(false)
  const pick = async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true)
    try { setAvatar(await shrink(f)); onSay(tx("Lovely. Your photo is saved on this phone only 💜")) } catch (err) { onSay(err.message === 'type' ? tx("Please pick a photo (JPEG, PNG, WebP or HEIC).") : err.message === 'size' ? tx("That photo is very large. Try one under 20 MB?") : tx("That picture didn’t open. Try another one?")) } setBusy(false) }
  const btn = 'h-11 px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5'
  const inputs = <><input ref={up} type="file" accept="image/*" hidden onChange={pick} /><input ref={cam} type="file" accept="image/*" capture="user" hidden onChange={pick} /></>
  if (compact) return <div className="relative shrink-0" aria-busy={busy}><Avatar size={size} ring="ring-4 ring-white shadow-md" name={name} />
    <button onClick={() => up.current?.click()} aria-label={src ? tx("Change your photo") : tx("Add your photo")} className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 ring-2 ring-white"><Camera size={16} /></button>{inputs}</div>
  return <div className="flex items-center gap-4">
    <div className="relative" aria-busy={busy}><Avatar size={size} ring="ring-4 ring-white shadow-md" name={name} />
      <button onClick={() => up.current?.click()} aria-label={src ? tx("Change your photo") : tx("Add your photo")} className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-amethyst text-white grid place-items-center shadow-md shadow-violet-300 ring-2 ring-white"><ImagePlus size={17} /></button></div>
    <div className="flex flex-col gap-1.5 items-start">
      <motion.button whileTap={{ scale: .96 }} onClick={() => up.current?.click()} className={`${btn} bg-white/85 border border-white text-plum`}><ImagePlus size={15} className="text-amethyst" />{src ? tx("Choose another") : tx("Upload a photo")}</motion.button>
      <div className="flex gap-1.5">
        <motion.button whileTap={{ scale: .96 }} onClick={() => cam.current?.click()} className={`${btn} bg-lav text-plum`}><Camera size={15} className="text-amethyst" />{tx("Take one")}</motion.button>
        {src && <motion.button whileTap={{ scale: .96 }} onClick={() => { setAvatar(''); onSay('Photo removed. Your initial is back.') }} aria-label={tx("Remove your photo")} className="w-11 h-11 rounded-full bg-white/85 border border-white text-[#B0305A] grid place-items-center"><Trash2 size={15} /></motion.button>}
      </div>
    </div>
    {inputs}
  </div>
}
