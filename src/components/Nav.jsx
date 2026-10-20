import { motion } from 'framer-motion'
import { IMG } from '../data'
import { House, CalendarHeart, HandHeart, Feather } from 'lucide-react'
export const TABS = [{ id: 'pulse', label: 'Home', icon: House }, { id: 'rhythm', label: 'Cycle', icon: CalendarHeart }, { id: 'relief', label: 'Care', icon: HandHeart }, { id: 'haven', label: 'Haven', icon: Feather }, { id: 'profile', label: 'Me', name: 'Me, your profile', avatar: true }]
export default function Nav({ tab, setTab }) {
  return (
    <nav className="fixed bottom-4 left-4 right-4 max-w-[398px] mx-auto glass !bg-white/55 backdrop-blur-xl rounded-full shadow-lg p-1.5 flex justify-between items-center z-50" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      {TABS.map(({ id, label, name, avatar, icon: Icon }) => {
        const on = tab === id
        return (
          <motion.button whileTap={{ scale: .9 }} key={id} onPointerDown={() => setTab(id)} onClick={() => setTab(id)} aria-label={name || label} aria-current={on ? 'page' : undefined}
            className={`relative min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center ${on ? (avatar ? 'pl-2.5 pr-3.5' : 'px-3.5') : (avatar ? 'p-2' : 'p-2.5') + ' text-muted hover:bg-gray-100/50 bg-white/70 border border-white/80 shadow-sm'}`}>
            {on && <motion.span layoutId="navpill" className="absolute inset-0 bg-[#6633D1] rounded-full shadow-md shadow-violet-300" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className={`relative flex items-center gap-2 font-medium text-xs scale-100 transition-all ${on ? 'text-white' : ''}`}>
              {avatar ? <img src={IMG.me} alt="" width="28" height="28" decoding="async" className={`w-7 h-7 rounded-full object-cover ${on ? 'ring-2 ring-white' : 'ring-2 ring-white/90 shadow-sm'}`} /> : <Icon size={21} strokeWidth={on ? 2.2 : 1.8} />}
              {on && <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}>{label}</motion.span>}
            </span>
          </motion.button>)
      })}
    </nav>)
}
