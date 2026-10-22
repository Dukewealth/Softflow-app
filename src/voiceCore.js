// Platform-free speech core (unit-tested in tests/voice.test.mjs). voice.js wires it to the app.
// Web: cancel + speak happen synchronously inside the tap, so Chrome/Android/iOS treat it as user-initiated (no awaits before speak()).
// Native: @capacitor-community/text-to-speech; if it fails (no engine / language), fall back to Web Speech when present.
// Pre-rendered clips (getClip(text) -> url | null) play first via HTMLAudioElement, created and play()ed inside the tap.
// A missing clip, or one that fails to load/play, falls back to device TTS for that line.
export function createVoice({ isNative, getNative, getWeb, lang, isOn, pickVoice, getClip, Audio: A }) {
  // ONE reusable HTMLAudioElement: unlocked by prime() inside the first tap, then later clips (auto-play on card change) play with no tap.
  let seq = 0, cur = null, el = null
  const getEl = url => { if (!el) { el = new A(url) } else { try { el.src = url } catch {} } return el }
  const stopAudio = () => { if (cur) { try { cur.onended = cur.onerror = null; cur.pause() } catch {} cur = null } }
  const webSpeak = (W, text, my, onEnd) => {
    try { W.synth.cancel(); if (W.synth.paused) W.synth.resume() } catch {}
    const u = new W.Utterance(text); u.lang = lang(); u.rate = 0.88; u.pitch = 1.05
    try { const v = pickVoice?.(); if (v) u.voice = v } catch {}
    u.onend = u.onerror = () => { if (my === seq) onEnd?.() }
    W.synth.speak(u); return true
  }
  function speak(text, onEnd, onBlocked) {
    if (!text || !isOn()) return false
    const my = ++seq; stopAudio()
    const url = A && getClip?.(text)
    if (url) { try { const W0 = getWeb(); if (W0) W0.synth.cancel() } catch {}
      try { const a = getEl(url); cur = a; let fell = false
        const fall = e => { if (fell || my !== seq) return; fell = true; if (cur === a) cur = null
          // autoplay policy refused (no gesture yet): device TTS would be refused too, so let the UI offer "Tap to hear"
          if (e?.name === 'NotAllowedError' && onBlocked) { onBlocked(); return } ttsSpeak(text, my, onEnd) }
        a.onended = () => { if (my === seq) { cur = null; onEnd?.() } }; a.onerror = () => fall()
        const p = a.play(); if (p && p.catch) p.catch(fall); return true } catch { cur = null } }
    return ttsSpeak(text, my, onEnd)
  }
  function ttsSpeak(text, my, onEnd) { const W = getWeb()
    if (!isNative()) { if (!W) { onEnd?.(); return false } try { return webSpeak(W, text, my, onEnd) } catch { return false } }
    getNative().then(async T => { try { await T.stop() } catch {} if (my !== seq) return
      await T.speak({ text, lang: lang(), rate: 0.85, pitch: 1.05, volume: 1, category: 'playback' }); if (my === seq) onEnd?.() })
      .catch(e => { try { console.warn('[voice] native TTS failed', e?.message) } catch {} if (my === seq && W) { try { webSpeak(W, text, my, onEnd) } catch {} } })
    return true
  }
  function stop() { seq++; stopAudio(); const W = getWeb()
    try { if (isNative()) getNative().then(T => T.stop()).catch(() => {}); if (W) W.synth.cancel() } catch {} }
  // call inside the first user tap: unlocks speech on iOS Safari / Chrome autoplay rules
  function prime() {
    if (A && !cur) { try { const a = getEl(SILENT); a.muted = true; const p = a.play(); const un = () => { try { a.pause(); a.muted = false } catch {} }; if (p && p.then) p.then(un, un); else un() } catch {} }
    const W = getWeb(); if (!W || isNative()) return; try { const u = new W.Utterance(' '); u.volume = 0; W.synth.speak(u) } catch {} }
  return { speak, stop, prime }
}
// 0.05 s of silent 8 kHz mono WAV, used to unlock the shared audio element inside the first tap
const SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'
