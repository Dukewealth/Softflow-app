// WebAudio-generated soundscapes (no network, royalty-free by construction)
export function createSoundscape(type) {
  const Ctx = window.AudioContext || window.webkitAudioContext; const ctx = new Ctx()
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination)
  const nodes = []
  const noise = () => { const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .18 } }
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; nodes.push(s); return s }
  if (type === 'drone') {
    [108, 216, 324].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = .12 / (i + 1); o.connect(g).connect(master); nodes.push(o) })
  } else {
    const n = noise(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = type === 'rain' ? 2600 : 700; n.connect(f)
    if (type === 'ocean') { const g = ctx.createGain(); g.gain.value = .6; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .09; lg.gain.value = .45; lfo.connect(lg).connect(g.gain); nodes.push(lfo); f.connect(g).connect(master) }
    else f.connect(master)
  }
  return {
    start() { ctx.resume(); nodes.forEach(n => n.start()); master.gain.linearRampToValueAtTime(.5, ctx.currentTime + 1.2) },
    stop() { master.gain.linearRampToValueAtTime(0, ctx.currentTime + .4); setTimeout(() => ctx.close(), 500) },
  }
}
