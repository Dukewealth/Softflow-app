import { tx } from '../i18n.js'
import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Bookmark, BookmarkCheck, BookOpen, Download, Leaf, Check } from 'lucide-react'
import { Sheet } from './LogSheets'
import { SectionHeader, PrimaryButton, Tag, Clock, TINT } from './ui'
import { BOOKS, CLASSICS, RECS } from './BookData'
import { isNative } from '../native'
async function saveEpubNative(b) {
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const buf = new Uint8Array(await (await fetch(b.epub)).arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  const r = await Filesystem.writeFile({ path: b.epub.split('/').pop(), data: btoa(bin), directory: Directory.Cache })
  try { await Share.share({ title: b.t, files: [r.uri], dialogTitle: tx("Save {0}", [b.t]) }) } catch {}
}

const Reader = lazy(() => import('./Reader'))
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
function useList() { const [l, setL] = useState(() => load('sf-booklist', [])); useEffect(() => localStorage.setItem('sf-booklist', JSON.stringify(l)), [l]); return [l, setL] }
export const readProgress = id => load('sf-read', {})[id]

const Cover = ({ b, layout }) => b.cover
  ? <motion.img layoutId={layout} src={b.cover} alt={tx("Cover of {0} by {1}", [b.t, b.a])} width="120" height="180" loading="lazy" decoding="async" onError={e => { e.currentTarget.style.visibility = 'hidden' }} className="w-full h-full object-cover rounded-2xl bg-lav" />
  : <motion.div layoutId={layout} role="img" aria-label={tx("Cover of {0} by {1}", [b.t, b.a])} className="w-full h-full rounded-2xl bg-amethyst text-white p-3 flex flex-col justify-between">
      <span className="font-serif italic text-[18px] leading-tight">{b.t}</span><span className="text-[11px] font-semibold text-lav">{b.a}</span></motion.div>

function Shelf({ items, onOpen, badge }) {
  return <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x -mx-4 px-4 pb-2 tab:grid tab:grid-cols-4 wide:grid-cols-5 tab:overflow-visible tab:mx-0 tab:px-0 tab:[&>*]:w-auto">{items.map(b => <motion.button key={b.id} whileTap={{ scale: .97 }} onClick={() => onOpen(b)}
    className="snap-start shrink-0 w-[140px] glass rounded-3xl p-2.5 flex flex-col text-left">
    <div className="relative h-[180px]"><Cover b={b} layout={`cover-${b.id}`} />{badge?.(b)}</div>
    <p className="font-extrabold text-plum text-[13px] leading-tight mt-2">{b.t}</p><p className="text-[11px] text-muted">{b.a}</p><p className="text-[11px] text-plum mt-1 leading-snug flex-1">{b.why}</p>
  </motion.button>)}</div>
}

function BookSheet({ b, onClose, list, setList }) {
  const saved = list.includes(b.id)
  return <Sheet title={b.t} sub={b.a} onClose={onClose} footer={<PrimaryButton onClick={() => setList(l => saved ? l.filter(x => x !== b.id) : [...l, b.id])} aria-pressed={saved}
    className={`w-full flex items-center justify-center gap-2 ${saved ? '!bg-[#D7F2E1] !text-plum !shadow-none' : ''}`}>{saved ? <><BookmarkCheck size={16} />{tx("Saved to my list")}</> : <><Bookmark size={16} />{tx("Save to my list")}</>}</PrimaryButton>}>
    <div className="flex gap-4 items-end"><div className="w-[110px] h-[165px] shrink-0 shadow-lg shadow-violet-200 rounded-2xl"><Cover b={b} layout={`cover-${b.id}`} /></div>
      <div className="pb-1"><Tag>{b.why}</Tag><p className="text-[12px] text-muted mt-2">{tx("A Softflow summary in our own words")}</p></div></div>
    <p className="text-[14px] text-plum leading-relaxed mt-4">{b.sum}</p>
    <p className="text-sm font-bold text-plum mt-4 mb-2">{tx("Key lessons")}</p>
    <ol className="space-y-2">{b.lessons.map((l, i) => <li key={i} className="flex gap-3 glass rounded-2xl p-3"><span className="w-7 h-7 rounded-full bg-lav text-amethyst text-xs font-extrabold grid place-items-center shrink-0">{i + 1}</span><span className="text-[13px] text-plum leading-snug">{l}</span></li>)}</ol>
    <div className="rounded-3xl p-4 mt-4" style={{ background: TINT.sage }}><p className="text-[11px] font-bold text-plum uppercase tracking-wider flex items-center gap-1.5"><Leaf size={13} className="text-amethyst" />{tx("Try this, cycle-friendly")}</p>
      <p className="text-[13px] text-plum mt-1.5 leading-snug">{b.try}</p></div>
    <a href={b.url} target="_blank" rel="noopener" className="mt-4 mb-1 min-h-[44px] flex items-center justify-center gap-1 text-[12px] font-bold text-muted">{tx("Get the book on Open Library")}<ArrowUpRight size={13} /></a>
  </Sheet>
}

function ClassicSheet({ b, onClose, onRead }) {
  const pr = readProgress(b.id)
  return <Sheet title={b.t} sub={`${b.a}${b.tr ? tx(", translated by {0}", [b.tr]) : ''} · ${b.year}`} onClose={onClose} footer={<PrimaryButton onClick={onRead} className="w-full flex items-center justify-center gap-2"><BookOpen size={16} />{pr ? tx("Continue reading · {0}%", [Math.round(pr.pct * 100)]) : tx("Read now, free")}</PrimaryButton>}>
    <div className="flex gap-4 items-end"><div className="w-[110px] h-[165px] shrink-0 shadow-lg shadow-violet-200 rounded-2xl"><Cover b={b} layout={`cover-${b.id}`} /></div>
      <div className="pb-1 flex flex-col gap-2 items-start"><Tag>{tx("Free classic")}</Tag><Clock>{tx("about {0}", [b.mins >= 60 ? `${Math.round(b.mins / 60)} h` : `${b.mins} min`])}</Clock></div></div>
    <p className="text-[14px] text-plum leading-relaxed mt-4">{tx("{0}. A public-domain classic you can read right here, even offline once opened.", [b.why])}</p>
    <a href={b.epub} download onClick={async e => { if (!isNative) return; e.preventDefault(); await saveEpubNative(b) }} className="mt-4 glass rounded-2xl min-h-[52px] px-4 flex items-center gap-3 text-plum"><Download size={18} className="text-amethyst" /><span className="flex-1"><span className="block text-sm font-bold">{tx("Download EPUB")}</span><span className="block text-[11px] text-muted">{b.epubLabel}</span></span></a>
    <p className="text-[11px] text-muted mt-3 leading-relaxed">{tx("{0} Source:", [b.license])}{" "}<a href={b.srcUrl} target="_blank" rel="noopener" className="font-bold text-amethyst underline">{b.src}</a>.</p>
  </Sheet>
}

function RecSheet({ b, onClose }) {
  return <Sheet title={b.t} sub={`${b.a} · ${b.year}`} onClose={onClose} footer={<a href={b.url} target="_blank" rel="noopener" className="w-full min-h-[48px] rounded-full bg-amethyst text-white font-bold text-sm flex items-center justify-center gap-2">{tx("Find the book on Open Library")}<ArrowUpRight size={16} /></a>}>
    <div className="flex gap-4 items-end"><div className="w-[110px] h-[165px] shrink-0 shadow-lg shadow-violet-200 rounded-2xl"><Cover b={b} layout={`cover-${b.id}`} /></div>
      <div className="pb-1 flex flex-col gap-2 items-start"><Tag>{tx("Recommended read")}</Tag><p className="text-[12px] text-muted">{b.why}</p></div></div>
    <p className="text-[14px] text-plum leading-relaxed mt-4">{b.desc}</p>
    <p className="text-[11px] text-muted mt-3 leading-relaxed">{tx("A recommended read, not available in the app. Our description, in our own words.")}</p>
  </Sheet>
}

export default function GrowBooks() {
  const [list, setList] = useList(); const [open, setOpen] = useState(null); const [reading, setReading] = useState(null); const [, tick] = useState(0)
  const saved = BOOKS.filter(b => list.includes(b.id))
  return <>
    <div id="grow" className="scroll-mt-4" />
    <SectionHeader title={tx("Grow")} sub={tx("Books that help you understand yourself, plus free classics to read right here.")} />
    <Shelf items={[...CLASSICS.map(b => ({ ...b, kind: 'classic' })), ...BOOKS.map(b => ({ ...b, kind: 'book' }))]} onOpen={b => setOpen(b)} badge={b => b.kind === 'classic' ? <>
      <Tag className="absolute left-2 top-2">{tx("Free to read")}</Tag>
      {(() => { const p = readProgress(b.id); return p && <span className="absolute left-2 right-2 bottom-2 h-1.5 rounded-full bg-white/80 overflow-hidden"><span className="block h-full bg-amethyst" style={{ width: `${Math.max(4, p.pct * 100)}%` }} /></span> })()}</>
      : list.includes(b.id) && <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-amethyst text-white grid place-items-center" role="img" aria-label={tx("Saved")}><Check size={14} /></span>} />
    <p className="text-sm font-bold text-plum mt-4 mb-2 px-1">{tx("Recommended reads")}</p>
    <Shelf items={RECS.map(b => ({ ...b, kind: 'rec' }))} onOpen={b => setOpen(b)} badge={() => <Tag className="absolute left-2 bottom-2">{tx("Recommended read")}</Tag>} />
    {saved.length > 0 && <p className="text-[12px] text-muted mt-1 px-1">{tx("My list: {0}", [saved.map(b => b.t).join(' · ')])}</p>}
    {createPortal(<><AnimatePresence>{open?.kind === 'book' && <BookSheet key="b" b={open} onClose={() => setOpen(null)} list={list} setList={setList} />}
      {open?.kind === 'rec' && <RecSheet key="r" b={open} onClose={() => setOpen(null)} />}
      {open?.kind === 'classic' && <ClassicSheet key="c" b={open} onClose={() => setOpen(null)} onRead={() => { setReading(open); setOpen(null) }} />}</AnimatePresence>
    <AnimatePresence>{reading && <Suspense fallback={null}><Reader key="r" b={reading} onClose={() => { setReading(null); tick(x => x + 1) }} /></Suspense>}</AnimatePresence></>, document.body)}
  </>
}
