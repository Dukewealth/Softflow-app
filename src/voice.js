// Voice guidance: reads a step aloud with the device's own text-to-speech (free, offline).
// Android app: @capacitor-community/text-to-speech (WebView speechSynthesis is unreliable). Web/PWA: Web Speech API.
// Fails silently when no TTS is available. On/off is shared across every guide (localStorage 'sf-voice', default on).
import { useEffect, useState } from 'react'
import { isNative } from './native'
import { LANG, LOCALE } from './i18n.js'
import { createVoice } from './voiceCore.js'
import { clipId } from './voiceText.js'
import MAN from '../public/voice/manifest.json'
// Pre-rendered Kokoro clips (scripts/voice/) in public/voice/<lang>/<id>.webm; manifest lists what exists.
const canWebm = (() => { try { return typeof Audio !== 'undefined' && !!new Audio().canPlayType('audio/webm; codecs="opus"') } catch { return false } })()
export const clipUrl = text => { const id = text && clipId(LANG, text); return id && MAN.clips?.[LANG]?.[id] && canWebm ? `/voice/${LANG}/${id}.webm` : null }
// warm the HTTP / service-worker cache for one guide's clips so it also works offline afterwards
export function preloadClips(texts) { if (typeof fetch === 'undefined') return; for (const t of texts) { const u = clipUrl(t); if (u) fetch(u).catch(() => {}) } }
const KEY = 'sf-voice', EV = 'sf-voice-change'
const BCP = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' }
export const voiceOn = () => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
export function setVoiceOn(on) { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch {} if (!on) stop(); dispatchEvent(new Event(EV)) }
export function useVoiceOn() { const [on, set] = useState(voiceOn); useEffect(() => { const h = () => set(voiceOn()); addEventListener(EV, h); return () => removeEventListener(EV, h) }, []); return [on, v => setVoiceOn(v)] }
const web = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
export const voiceAvailable = () => isNative || web() || canWebm
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter(v => v.lang?.toLowerCase().startsWith(LANG)); if (!vs.length) return null
  const fem = /female|woman|samantha|victoria|karen|moira|tessa|zira|aria|jenny|amelie|amélie|audrey|marie|julie|monica|mónica|paulina|helena|elvira|google (us english|français|español)/i
  return vs.find(v => v.lang === LOCALE && fem.test(v.name)) || vs.find(v => fem.test(v.name)) || vs.find(v => v.lang === LOCALE) || vs[0]
}
let tts = null
const core = createVoice({ isNative: () => isNative, getNative: () => (tts ||= import('@capacitor-community/text-to-speech').then(m => m.TextToSpeech)),
  getWeb: () => web() ? { synth: speechSynthesis, Utterance: SpeechSynthesisUtterance } : null, lang: () => BCP[LANG] || 'en-US', isOn: voiceOn, pickVoice,
  getClip: clipUrl, Audio: typeof Audio !== 'undefined' ? Audio : null })
// speak() starts speech synchronously when called from a tap (no await before it). Returns true when speech was started.
export const speak = (text, onEnd, onBlocked) => core.speak(text, onEnd, onBlocked)
// true once the user has tapped anywhere (audio unlocked), so cards may start their clip by themselves. The Android app has no autoplay gate.
let unlocked = !!isNative
export const audioUnlocked = () => unlocked
export const unlockAudio = () => { unlocked = true; if (voiceOn()) core.prime() }
export const stop = () => core.stop()
if (typeof window !== 'undefined' && web()) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices() } catch {} addEventListener('pagehide', () => stop()) }
if (typeof window !== 'undefined') addEventListener('pointerdown', () => unlockAudio(), { once: true, capture: true })
