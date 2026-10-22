// Platform-free speech core (unit-tested in tests/voice.test.mjs). voice.js wires it to the app.
// Web: cancel + speak happen synchronously inside the tap, so Chrome/Android/iOS treat it as user-initiated (no awaits before speak()).
// Native: @capacitor-community/text-to-speech; if it fails (no engine / language), fall back to Web Speech when present.
export function createVoice({ isNative, getNative, getWeb, lang, isOn, pickVoice }) {
  let seq = 0
  const webSpeak = (W, text, my, onEnd) => {
    try { W.synth.cancel(); if (W.synth.paused) W.synth.resume() } catch {}
    const u = new W.Utterance(text); u.lang = lang(); u.rate = 0.88; u.pitch = 1.05
    try { const v = pickVoice?.(); if (v) u.voice = v } catch {}
    u.onend = u.onerror = () => { if (my === seq) onEnd?.() }
    W.synth.speak(u); return true
  }
  function speak(text, onEnd) {
    if (!text || !isOn()) return false
    const my = ++seq, W = getWeb()
    if (!isNative()) { if (!W) { onEnd?.(); return false } try { return webSpeak(W, text, my, onEnd) } catch { return false } }
    getNative().then(async T => { try { await T.stop() } catch {} if (my !== seq) return
      await T.speak({ text, lang: lang(), rate: 0.85, pitch: 1.05, volume: 1, category: 'playback' }); if (my === seq) onEnd?.() })
      .catch(e => { try { console.warn('[voice] native TTS failed', e?.message) } catch {} if (my === seq && W) { try { webSpeak(W, text, my, onEnd) } catch {} } })
    return true
  }
  function stop() { seq++; const W = getWeb()
    try { if (isNative()) getNative().then(T => T.stop()).catch(() => {}); if (W) W.synth.cancel() } catch {} }
  // call inside the first user tap: unlocks speech on iOS Safari / Chrome autoplay rules
  function prime() { const W = getWeb(); if (!W || isNative()) return; try { const u = new W.Utterance(' '); u.volume = 0; W.synth.speak(u) } catch {} }
  return { speak, stop, prime }
}
