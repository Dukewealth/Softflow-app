// Hands-free card player: each card speaks as soon as it appears; when its timer (if any) and clip are done, move to the next.
import { useEffect, useRef, useState } from 'react'
import { speak, stop as voiceStop, voiceOn, audioUnlocked, unlockAudio, useVoiceOn } from './voice'
import { planCard, ready, PAUSE_MS } from './autoFlow.js'
export function useAutoFlow({ active, cardKey, text, secs = 0, paused = false, onNext }) {
  const [on] = useVoiceOn(); const [blocked, setBlocked] = useState(false); const [left, setLeft] = useState(secs)
  const next = useRef(onNext); next.current = onNext; const [nonce, setNonce] = useState(0)
  useEffect(() => {
    if (!active || paused) { voiceStop(); return }
    let dead = false, timerDone = false, clipDone = false, adv = null
    const check = () => { if (!dead && ready({ timerDone, clipDone }) && !adv) adv = setTimeout(() => { if (!dead) next.current?.() }, PAUSE_MS) }
    const isBlocked = on && !audioUnlocked() && !nonce
    let plan = planCard({ secs, voice: on && voiceOn(), blocked: isBlocked, text })
    setBlocked(isBlocked)
    if (plan.waitClip) {
      const started = speak(text, () => { clipDone = true; check() }, () => { if (dead) return; setBlocked(true); clipDone = !!secs; check() })
      if (!started) { plan = planCard({ secs, voice: false, text }); clipDone = true }
    } else clipDone = plan.ms !== null
    setLeft(secs)
    let t = null
    if (plan.ms === null) timerDone = false
    else if (secs) { let l = secs; t = setInterval(() => { l--; setLeft(Math.max(l, 0)); if (l <= 0) { clearInterval(t); timerDone = true; check() } }, 1000) }
    else t = setTimeout(() => { timerDone = true; check() }, plan.ms)
    return () => { dead = true; clearInterval(t); clearTimeout(t); clearTimeout(adv); voiceStop() }
  }, [active, cardKey, paused, on, nonce])
  // "Tap to hear": a real tap, so audio is allowed; restarts this card with sound
  const hear = () => { unlockAudio(); setBlocked(false); setNonce(n => n + 1) }
  return { blocked, left, hear }
}
