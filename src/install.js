import { useEffect, useState } from 'react'
// beforeinstallprompt is captured by an inline script in index.html so it is never lost before React mounts.
export function platform() {
  const ua = navigator.userAgent
  const ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Twitter|TikTok|musical_ly|Snapchat|LinkedInApp|GSA\/|Pinterest/i.test(ua)
  const v = (ua.match(/OS (\d+)_(\d+)/) || []).slice(1).map(Number), iosVer = v.length ? v[0] + v[1] / 10 : 0
  if (ios) { if (inApp) return 'inapp'; if (/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)) return iosVer >= 16.4 ? 'ios-other' : 'ios-old'; return 'ios-safari' }
  if (inApp) return 'inapp'
  return /android/i.test(ua) ? 'android' : 'desktop'
}
import { isNative } from './native'
export const isStandalone = () => isNative || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
export function useInstall() {
  const [evt, setEvt] = useState(() => window.__bip), [installed, setInstalled] = useState(isStandalone)
  useEffect(() => { const h = () => { setEvt(window.__bip); if (!window.__bip && localStorage.getItem('sf-installed') === '1') setInstalled(true) }
    addEventListener('sf-bip', h); const mq = matchMedia('(display-mode: standalone)'), m = () => setInstalled(isStandalone()); mq.addEventListener?.('change', m)
    return () => { removeEventListener('sf-bip', h); mq.removeEventListener?.('change', m) } }, [])
  const prompt = async () => { const e = window.__bip; if (!e) return null; e.prompt(); const r = await e.userChoice; window.__bip = null; setEvt(null); if (r.outcome === 'accepted') setInstalled(true); return r.outcome }
  return { canPrompt: !!evt, prompt, installed, plat: platform() }
}
