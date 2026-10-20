import { createPortal } from 'react-dom'
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sheet } from './LogSheets'
import { PrimaryButton, stagger } from './ui'
// Bottom sheet in a portal (so the nav never covers it), with the same Sheet chrome as the log sheets
export default function SoftSheet({ open, onClose, title, sub, children, done = 'Done' }) {
  useEffect(() => { if (!open) return; const h = e => e.key === 'Escape' && onClose(); addEventListener('keydown', h); return () => removeEventListener('keydown', h) }, [open])
  return createPortal(<AnimatePresence>{open && <Sheet key="s" title={title} sub={sub} onClose={onClose} footer={<PrimaryButton className="w-full" onClick={onClose}>{done}</PrimaryButton>}>
    <motion.div variants={stagger} initial="hidden" animate="show">{children}</motion.div></Sheet>}</AnimatePresence>, document.body)
}
