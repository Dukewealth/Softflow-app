const k = (d) => { const x = new Date(2026, 9, 21); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}` }
const starts = [-182, -154, -125, -97, -68, -39, -10], S = ['Cramps','Back ache','Bloating','Headache','Tender breasts','Tired','Moody','Cravings']
const cycle = { periods: starts.map((s, i) => ({ id: 'p' + i, start: k(s), end: i === 6 ? null : k(s + 4), flow: ['Medium','Heavy','Medium','Light','Medium','Heavy','Medium'][i], symptoms: [S[i % 8], S[(i + 3) % 8]], note: '' })),
  ovulations: [{ id: 'o1', date: k(-54), signs: ['mucus', 'lh'], note: '' }, { id: 'o2', date: k(-25), signs: ['mucus', 'twinge', 'bbt'], note: '' }], signs: { [k(-54)]: ['mucus', 'lh'], [k(-25)]: ['mucus', 'twinge', 'bbt'], [k(0)]: ['mucus'] } }
const habits = {}; for (let d = -6; d <= 0; d++) habits[k(d)] = ['water', 'walk', 'grat', 'read'].slice(0, 2 + ((d + 9) % 3))
const seed = { 'sf-cycle': cycle, 'sf-profile': { name: 'Amara', cycleLen: 28, periodLen: 5 }, 'sf-name-set': '1', 'sf-onboarded': '1', 'sf-intro': '1', 'sf-install-card': '0', 'sf-install-dismissed': '1',
  'sf-backup-at': String(Date.now()), 'sf-badges': ['l0', 'l1', 'first', 'streak3'], 'sf-habits': habits, 'sf-day': [1], 'sf-reminder': '1', 'sf-period-reminder': '1',
  'sf-affirm': { mine: [], days: [k(-3), k(-2), k(-1)] }, 'sf-read': { meditations: { ch: 2, y: 0, pct: .32, at: Date.now() } }, 'sf-booklist': ['period-power'] }

export { seed }
