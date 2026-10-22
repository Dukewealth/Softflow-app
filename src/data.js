import { tx } from './i18n.js'
const u = (id, w = 600, h) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${Math.min(w, 600)}${h ? `&h=${h}` : ''}&q=70`
export const ID = {
  denim: 'photo-1594744803329-e58b31de8bf5',
  white: 'photo-1611432579699-484f7990b127', warm: 'photo-1567532939604-b6b5b0db2604',
  glasses: 'photo-1580489944761-15a19d654956',
  sunny: 'photo-1546961329-78bef0414d7c', mug: 'photo-1758273239900-2f0e2e051027',
  water: 'photo-1731605746654-a4142a04ad20', walk: 'photo-1718545776716-786967b902b2', bed: 'photo-1547560444-e3a9cbe4419f',
  forest: 'photo-1688499154258-b15ed38b0dc0',
  winter: 'photo-1487412720507-e7ab37603c6f', laugh: 'photo-1531123414780-f74242c2b052', curls: 'photo-1573497019940-1c28c88b4f3e', denimCurls: 'photo-1517365830460-955ce3ccd263',
}

export { u }
// Pexels (Pexels License, hotlinked with compression) — see CREDITS.md
export const PX = { cramps: 5938354, back: 7298685, tired: 5591897, bloat: 3807733, obHello: 31987740, obName: 6779625, obCycle: 7005388, obRemind: 4350179,
  pTrack: 33359322, pProducts: 7691887, pHygiene: 6560306, pFood: 6120503, pMove: 7242885, pSex: 3756450, pPms: 6382615, pDoctor: 4266944,
  hBreath: 18208989, hFocus: 5908493, hGrow: 5237975,
  gHead: 4153230, gMood: 6670109, gNausea: 6753226, gTender: 5340282 }
// Self-hosted, approved replacements (public/images, webp at 2x). px() returns these for the ids below.
export const LOCAL = { [PX.cramps]: '/images/care-cramps.webp', [PX.back]: '/images/care-back.webp', [PX.tired]: '/images/care-fatigue.webp', [PX.bloat]: '/images/care-bloating.webp', [PX.pSex]: '/images/lesson-sex.webp', [PX.pPms]: '/images/lesson-pmdd.webp', [PX.pDoctor]: '/images/lesson-checked.webp', [PX.obHello]: '/images/onboard-hello-smile.webp',
  [PX.gHead]: '/images/care-headache.webp', [PX.gMood]: '/images/care-lowmood.webp', [PX.gNausea]: '/images/care-nausea.webp', [PX.gTender]: '/images/care-tender.webp' }
export const px = (id, w = 600) => LOCAL[id] || `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`
export const IMG = {
  hero: '/images/hero-women.webp', hero800: '/images/hero-women-800.webp', vinyl: u(ID.forest, 500), examIntro: '/images/exam-intro.webp', breastShapes: '/images/breast-shapes.webp',
  avatars: [ID.curls, ID.denimCurls, ID.glasses].map(i => u(i, 80, 80)),
}
export const RITUALS = [
  { id: 1, title: tx("Sip & glow"), tags: ['Hydration'], mins: 5, tint: '#D7F2E1', img: u(ID.water, 600),
    benefit: tx("Steady sips support your energy and the clear, stretchy fluid your body makes around ovulation."), why: tx("Fluid needs rise now") },
  { id: 2, title: tx("Warm tea pause"), tags: ["Cramps & Relief"], mins: 10, tint: '#F5CFF0', img: u(ID.mug, 600),
    benefit: tx("Some women feel a brief one-sided twinge at ovulation. Warmth and ginger tea can soften it."), why: tx("For mid-cycle twinges") },
  { id: 3, title: tx("Sunny stroll"), tags: ["Cramps & Relief"], mins: 20, tint: '#E4D8FF', img: u(ID.walk, 600),
    benefit: tx("An easy walk lifts your mood, eases tension, and daylight helps you sleep sweetly tonight."), why: tx("Your energy is bright") },
  { id: 4, title: tx("Cozy wind-down"), tags: ['Rest'], mins: 30, tint: '#FDF1DC', img: u(ID.bed, 600),
    benefit: tx("Lights low, screens away, 7–9 hours of sleep — your hormones and mood will thank you."), why: tx("Sleep can feel lighter now") },
]
export const FILTERS = [
  { k: 'All', sub: tx("Picked for you") }, { k: 'Cramps & Relief', label: tx("Ease"), sub: tx("Twinges & aches") },
  { k: 'Rest', sub: tx("Slow down") }, { k: 'Hydration', label: tx("Hydrate"), sub: tx("Sip & glow") },
]
export const PHASES = [
  { name: 'Menstrual', season: tx("Inner Winter"), emoji: '❄️', line: tx("Your inner winter — rest is wisdom"), days: tx("Day 1–5"), len: tx("~5 days"), from: 1, to: 5, color: '#FBE4EE', ink: '#C2416B', arc: '#F4A6C0',
    img: u(ID.winter, 600), hormones: tx("Estrogen and progesterone are at their lowest, so your uterine lining gently sheds."),
    feel: [['Energy', tx("Quieter, inward")], ['Mood', 'Reflective'], ['Skin', tx("May feel drier")], ['Appetite', tx("Craves warmth")]],
    tips: [['Nourish', tx("Iron-rich lentils & greens, with vitamin C to absorb it")], ['Move', tx("Slow walks and soft stretching")], ['Rest', tx("Heat, early nights, and a guilt-free “no”")]] },
  { name: 'Follicular', season: tx("Inner Spring"), emoji: '🌱', line: tx("Your inner spring — fresh starts"), days: tx("Day 6–12"), len: tx("~7 days"), from: 6, to: 12, color: '#E2F5EA', ink: '#15803D', arc: '#86D8A8',
    img: u(ID.sunny, 600), hormones: tx("Estrogen rises steadily as an egg matures — many women feel lighter and more curious."),
    feel: [['Energy', 'Rising'], ['Mood', tx("Hopeful, playful")], ['Skin', tx("Often clearer")], ['Appetite', 'Lighter']],
    tips: [['Nourish', tx("Fresh veg, protein and fermented foods")], ['Move', tx("Try something new — dance, a class, a hike")], ['Rest', tx("Dream and plan; ideas flow now")]] },
  { name: 'Ovulatory', season: tx("Inner Summer"), emoji: '☀️', line: tx("Your inner summer — you’re glowing"), days: tx("Day 13–16"), len: tx("~4 days"), from: 13, to: 16, color: '#FFF1C9', ink: '#B45309', arc: '#F7CF8A',
    img: u(ID.laugh, 600), hormones: tx("Estrogen peaks and a surge of LH releases an egg. A small testosterone lift can boost confidence."),
    feel: [['Energy', tx("At its brightest")], ['Mood', tx("Social, confident")], ['Skin', tx("That natural glow")], ['Appetite', tx("May dip a little")]],
    tips: [['Nourish', tx("Fibre-rich veg and plenty of water")], ['Move', tx("Your strongest, most joyful workouts")], ['Rest', tx("Say yes to people — and still protect sleep")]] },
  { name: 'Luteal', season: tx("Inner Autumn"), emoji: '🍂', line: tx("Your inner autumn — slow & cozy"), days: tx("Day 17–28"), len: tx("~12 days"), from: 17, to: 28, color: '#EDE4FF', ink: '#7C3AED', arc: '#C4B5FD',
    img: u(ID.warm, 600), hormones: tx("Progesterone rises after ovulation, then both hormones fall before your period. Turning inward is natural."),
    feel: [['Energy', tx("Winding down")], ['Mood', tx("More sensitive late on")], ['Skin', tx("Pre-period breakouts")], ['Appetite', tx("Hungrier — that’s normal")]],
    tips: [['Nourish', tx("Complex carbs and magnesium (nuts, dark chocolate)")], ['Move', tx("Gentle strength and long walks")], ['Rest', tx("Earlier nights, fewer plans, more softness")]] },
]
export const RHYTHM_HERO = u(ID.denim, 600)
export const LESSON_IMG = [u(ID.white, 600), u('photo-1607746882042-944635dfe10e', 600), u('photo-1758272420171-6e7de7b36789', 600), u('photo-1712231381328-5f94a4b6995a', 600), u('photo-1499952127939-9bbf5af6c51c', 600)]
