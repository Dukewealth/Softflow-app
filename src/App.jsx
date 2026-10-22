import { tx } from './i18n.js'
import { stop as voiceStop } from './voice'
import { useEffect, useLayoutEffect, useState, useCallback, lazy, Suspense } from 'react'
import { hideSplash } from './native'
import { motion } from 'framer-motion'
import Nav from './components/Nav'
import { Blobs } from './components/ui'
import { CycleProvider } from './cycle'
import { CycleSheets } from './components/LogSheets'
// Code-split: Home loads first; the other tabs and pages load on demand and are prefetched when the browser is idle.
const load = { rhythm: () => import('./screens/Rhythm'), relief: () => import('./screens/Relief'), haven: () => import('./screens/Haven'), profile: () => import('./screens/Profile'), install: () => import('./screens/InstallPage'), privacy: () => import('./screens/Privacy'), plans: () => import('./screens/Plans'), legal: () => import('./screens/Legal') }
const Plans = lazy(load.plans), InstallPage = lazy(load.install), Privacy = lazy(load.privacy), Profile = lazy(load.profile)
const Support = lazy(() => load.legal().then(m => ({ default: m.Support }))), Terms = lazy(() => load.legal().then(m => ({ default: m.Terms }))), Help = lazy(() => load.legal().then(m => ({ default: m.Help })))
import Intro from './components/Intro'
import { NotifyManager } from './notifyClient'
import { WelcomeManager } from './welcomeClient'
import Onboarding, { needsOnboarding } from './components/Onboarding'
import { Card } from './components/ui'
import { SoftGate } from './components/Account'
import { FLAGS } from './flags'
import { track, pageview, APP_VERSION } from './analytics'
import { isNative, platformName } from './native'
import { LANG } from './i18n.js'
import Pulse from './screens/Pulse'
const Rhythm = lazy(load.rhythm), Relief = lazy(load.relief), Haven = lazy(load.haven)
import { IMG, PHASES, PX, px } from './data'
const S = { pulse: Pulse, rhythm: Rhythm, relief: Relief, haven: Haven, profile: Profile }
const ORDER = ['pulse', 'rhythm', 'relief', 'haven', 'profile']
// /profile is a deep link to the Profile tab
const initialTab = () => { if (location.pathname.startsWith('/profile')) { history.replaceState(null, '', '/?tab=profile'); return 'profile' } const t = new URLSearchParams(location.search).get('tab'); return ORDER.includes(t) ? t : 'pulse' }
// warm the image cache for the other tabs once the browser is idle
const PRELOAD = [PX.cramps, PX.back, PX.tired, PX.bloat].map(i => px(i)).concat([ IMG.vinyl, IMG.examIntro, ...PHASES.map(p => p.img)])
export default function App() {
  useLayoutEffect(() => { document.getElementById('boot')?.remove(); hideSplash() }, []) // hand off from the pre-React launch frame in the same commit as <Intro>
  const [tab, setTabState] = useState(initialTab)
  const [visited, setVisited] = useState(() => new Set([tab]))
  const [path, setPath] = useState(location.pathname)
  const [onboard, setOnboard] = useState(needsOnboarding)
  const scrolls = useState(() => ({}))[0]
  // anonymous usage (no-op without a key or consent): one app_open per launch, a pageview per tab shown
  useEffect(() => { const pwa = matchMedia?.('(display-mode: standalone)').matches || navigator.standalone; track('app_open', { platform: isNative ? platformName : pwa ? 'pwa' : 'web', language: LANG, app_version: APP_VERSION }) }, [])
  useEffect(() => { voiceStop() }, [tab]) // leaving a screen silences voice guidance
  useEffect(() => { const h = () => { if (location.pathname.startsWith('/profile')) { history.replaceState(null, '', '/?tab=profile'); setPath('/'); setTab('profile'); return } setPath(location.pathname) }; addEventListener('popstate', h); return () => removeEventListener('popstate', h) }, [])
  // sf-go: a notification tap (or in-app link) like /?tab=relief&view=learn → switch tab, then let the screen open its section
  useEffect(() => { const h = e => { const q = new URL(e.detail, location.origin).searchParams, t = q.get('tab'); if (!ORDER.includes(t)) return; setTab(t)
    const view = q.get('view'), section = q.get('section'); if (view || section) setTimeout(() => dispatchEvent(new CustomEvent('sf-section', { detail: { tab: t, view, section } })), 60) }
    addEventListener('sf-go', h); return () => removeEventListener('sf-go', h) }, [])
  useEffect(() => {
    const idle = window.requestIdleCallback || (cb => setTimeout(cb, 1200))
    const id = idle(() => { Object.values(load).forEach(f => f()); PRELOAD.forEach(src => { const i = new Image(); i.decoding = 'async'; i.src = src }) })
    return () => (window.cancelIdleCallback || clearTimeout)(id)
  }, [])
  const setTab = useCallback(t => {
    if (location.pathname !== '/') { history.pushState({}, '', '/'); setPath('/') }
    setTabState(prev => { if (prev === t) { window.scrollTo({ top: 0, behavior: 'smooth' }); return prev } scrolls[prev] = window.scrollY; requestAnimationFrame(() => window.scrollTo(0, scrolls[t] || 0)); return t })
    setVisited(v => v.has(t) ? v : new Set(v).add(t))
  }, [])
  const onPrivacy = path.startsWith('/privacy'), onSupport = path.startsWith('/support'), onTerms = path.startsWith('/terms'), onHelp = path.startsWith('/help'), onPlans = path.startsWith('/plans') && FLAGS.plansVisible, onDoc = onPrivacy || onSupport || onTerms || onHelp || onPlans, lost = !['/', '/index.html'].includes(path) && !path.startsWith('/install') && !onDoc
  const onInstall = path.startsWith('/install') || onDoc || lost
  useEffect(() => { if (!onboard && !onInstall) pageview(tab) }, [tab, onInstall, onboard])
  useEffect(() => { document.title = onPrivacy ? tx("Privacy · Softflow") : onSupport ? tx("Help & support · Softflow") : onTerms ? tx("Terms of use · Softflow") : onHelp ? tx("Help & FAQ · Softflow") : onPlans ? tx("Plans · Softflow") : tab === 'profile' ? tx("Your profile · Softflow") : lost ? tx("Page not found · Softflow") : 'Softflow' }, [path, tab])
  // First run: render onboarding ALONE. Home and the tabs aren't mounted until she finishes, so nothing can show through.
  if (onboard) return <CycleProvider><Onboarding onDone={() => { scrollTo(0, 0); setOnboard(false) }} /><Intro /></CycleProvider>
  return (<CycleProvider>
    <div className="max-w-[430px] tab:max-w-[760px] wide:max-w-[960px] tab:px-8 mx-auto min-h-dvh relative bg-[#F5F3F8] pb-24 pt-4 px-4 safe overflow-x-hidden">
      <Blobs />
      <div className="relative z-10">
        {onInstall && <main>
        <Suspense fallback={null}>{path.startsWith('/install') && <InstallPage />}
        {onPrivacy && <Privacy />}
        {onSupport && <Support />}
        {onTerms && <Terms />}
        {onHelp && <Help />}{onPlans && <Plans />}</Suspense>
        {lost && <Card className="p-6 mt-10 text-center"><p className="text-4xl">🌸</p><h1 className="text-[22px] font-extrabold text-plum mt-2">{tx("This page drifted away")}</h1><p className="text-sm text-muted mt-1">{tx("The link may be old. Everything you logged is safe.")}</p>
          <button onClick={() => setTab('pulse')} className="mt-4 h-12 px-6 rounded-full bg-amethyst text-white font-bold text-sm shadow-md shadow-violet-300">{tx("Take me home")}</button></Card>}</main>}
        {ORDER.map(k => { if (!visited.has(k)) return null; const Screen = S[k], on = k === tab && !onInstall
          return <motion.main key={k} hidden={!on} aria-hidden={!on} initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: .15 }}>
            <Suspense fallback={<div className="min-h-screen" />}><Screen go={setTab} active={on} /></Suspense>
          </motion.main> })}
      </div>
      <Nav tab={onInstall ? '' : tab} setTab={setTab} />
      <CycleSheets />
      <NotifyManager /><WelcomeManager />
      {tab === 'pulse' && !onInstall && <SoftGate inRelief={false} onboarding={false} />}
      <Intro />
    </div></CycleProvider>)
}
