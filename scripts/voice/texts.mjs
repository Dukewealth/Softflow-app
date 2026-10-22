// Collects every voice-guided line, per language, exactly as the app builds it. Usage: node scripts/voice/texts.mjs > /tmp/voice-texts.json
import { createServer } from 'vite'
const out = {}
for (const lang of ['en', 'fr', 'es']) {
  const mem = { 'sf-lang': lang }; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v) }, removeItem: k => { delete mem[k] } }
  const v = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
  const T = await v.ssrLoadModule('/src/voiceText.js'), I = await v.ssrLoadModule('/src/i18n.js')
  if (I.LANG !== lang) throw new Error(`lang ${I.LANG} != ${lang}`)
  const { GUIDES } = await v.ssrLoadModule('/src/components/ReliefGuide.jsx'), { L } = await v.ssrLoadModule('/src/components/PeriodEd.jsx')
  const { STEPS } = await v.ssrLoadModule('/src/components/BreastExam.jsx'), { FACTS } = await v.ssrLoadModule('/src/components/BodyLiteracy.jsx')
  const items = []
  for (const [sym, g] of Object.entries(GUIDES)) { g.steps.forEach((st, i) => items.push({ group: 'relief', key: `${sym}#${i + 1}`, text: T.stepLine(st) })); items.push({ group: 'relief', key: `${sym}#flags`, text: T.flagsLine(I.tx('When to see a doctor'), g.flags) }) }
  L.forEach((l, i) => items.push({ group: 'learn', key: `lesson#${i + 1}`, text: T.lessonLine(l) }))
  STEPS.forEach((s, i) => items.push({ group: 'breast', key: `exam#${i + 1}`, text: T.examLine(s) }))
  FACTS.forEach((f, i) => items.push({ group: 'breast', key: `fact#${i + 1}`, text: T.factLine(f) }))
  items.forEach(x => { x.id = T.clipId(lang, x.text) })
  out[lang] = items; await v.close()
}
process.stdout.write(JSON.stringify(out, null, 1))
