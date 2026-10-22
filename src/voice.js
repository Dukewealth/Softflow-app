// Voice guidance: reads a step aloud with the device's own text-to-speech (free, offline).
// Android app: @capacitor-community/text-to-speech (WebView speechSynthesis is unreliable). Web/PWA: Web Speech API.
// Fails silently when no TTS is available. On/off is shared across every guide (localStorage 'sf-voice', default on).
import { useEffect, useState } from 'react'
import { isNative } from './native'
import { LANG, LOCALE } from './i18n.js'
const KEY = 'sf-voice', EV = 'sf-voice-change'
const BCP = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' }
export const voiceOn = () => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
export function setVoiceOn(on) { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch {} if (!on) stop(); dispatchEvent(new Event(EV)) }
export function useVoiceOn() { const [on, set] = useState(voiceOn); useEffect(() => { const h = () => set(voiceOn()); addEventListener(EV, h); return () => removeEventListener(EV, h) }, []); return [on, v => setVoiceOn(v)] }
const web = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
export const voiceAvailable = () => isNative || web()
let seq = 0
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter(v => v.lang?.toLowerCase().startsWith(LANG)); if (!vs.length) return null
  const fem = /female|woman|samantha|victoria|karen|moira|tessa|zira|aria|jenny|amelie|amélie|audrey|marie|julie|monica|mónica|paulina|helena|elvira|google (us english|français|español)/i
  return vs.find(v => v.lang === LOCALE && fem.test(v.name)) || vs.find(v => fem.test(v.name)) || vs.find(v => v.lang === LOCALE) || vs[0]
}
export async function speak(text, onEnd) {
  if (!text || !voiceOn()) return; const my = ++seq; await stop(true); if (my !== seq) return
  const lang = BCP[LANG] || 'en-US'
  try {
    if (isNative) { const { TextToSpeech } = await import('@capacitor-community/text-to-speech'); if (my !== seq) return; await TextToSpeech.speak({ text, lang, rate: 0.85, pitch: 1.05, volume: 1, category: 'playback' }); if (my === seq) onEnd?.(); return }
    if (!web()) return onEnd?.()
    const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.88; u.pitch = 1.05; const v = pickVoice(); if (v) u.voice = v
    u.onend = u.onerror = () => { if (my === seq) onEnd?.() }
    speechSynthesis.speak(u)
  } catch {}
}
export async function stop(keepSeq) {
  if (!keepSeq) seq++
  try { if (isNative) { const { TextToSpeech } = await import('@capacitor-community/text-to-speech'); await TextToSpeech.stop() } else if (web()) speechSynthesis.cancel() } catch {}
}
if (typeof window !== 'undefined' && web()) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices() } catch {} addEventListener('pagehide', () => stop()) }
