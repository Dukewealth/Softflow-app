// Creates the "Softflow growth" dashboard in PostHog EU. Needs POSTHOG_PERSONAL_KEY (personal API key, never printed).
// Usage: node scripts/posthog/dashboard.mjs   (idempotent-ish: reuses a dashboard with the same name)
const H = 'https://eu.posthog.com', K = process.env.POSTHOG_PERSONAL_KEY
if (!K) { console.error('POSTHOG_PERSONAL_KEY missing'); process.exit(2) }
const api = async (path, opt = {}) => { const r = await fetch(H + path, { ...opt, headers: { Authorization: `Bearer ${K}`, 'Content-Type': 'application/json' } }); const t = await r.text(); if (!r.ok) throw new Error(`${r.status} ${path}: ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {} }
const proj = process.env.POSTHOG_PROJECT_ID ? { id: process.env.POSTHOG_PROJECT_ID, name: 'env' } : (() => { throw new Error('set POSTHOG_PROJECT_ID') })()
console.log('project', proj.id, proj.name)
const P = `/api/projects/${proj.id}`
const NOTEST = [{ type: 'event', key: '$viewport_width', operator: 'is_not', value: [391] }]
const ev = (event, math = 'dau', name, extra = {}) => ({ kind: 'EventsNode', event, name: name || event, math, properties: NOTEST, ...extra })
const trends = (series, o = {}) => ({ kind: 'InsightVizNode', source: { kind: 'TrendsQuery', series, interval: o.interval || 'day', dateRange: { date_from: o.from || '-90d' }, ...(o.breakdown ? { breakdownFilter: { breakdown: o.breakdown, breakdown_type: 'event' } } : {}), trendsFilter: { display: o.display || 'ActionsLineGraph', ...(o.formula ? { formula: o.formula } : {}) } } })
const INS = [
  ['DAU · WAU · MAU', trends([ev('app_open', 'dau', 'DAU'), ev('app_open', 'weekly_active', 'WAU'), ev('app_open', 'monthly_active', 'MAU')])],
  ['Stickiness (DAU / MAU)', trends([ev('app_open', 'dau', 'DAU'), ev('app_open', 'monthly_active', 'MAU')], { formula: 'A / B' })],
  ['New users per week (first app_open)', trends([ev('app_open', 'first_time_for_user', 'New users')], { interval: 'week', from: '-180d', display: 'ActionsBar' })],
  ['Weekly retention (app_open → app_open)', { kind: 'InsightVizNode', source: { kind: 'RetentionQuery', dateRange: { date_from: '-90d' }, properties: NOTEST, retentionFilter: { period: 'Week', totalIntervals: 9, retentionType: 'retention_first_time', targetEntity: { id: 'app_open', type: 'events', name: 'app_open' }, returningEntity: { id: 'app_open', type: 'events', name: 'app_open' } } } }],
  ['Active users by platform', trends([ev('app_open', 'dau', 'Users')], { breakdown: 'platform', interval: 'week', display: 'ActionsBar' })],
  ['Active users by language', trends([ev('app_open', 'dau', 'Users')], { breakdown: 'language', interval: 'week', display: 'ActionsBar' })],
  ['Top tabs viewed', trends([ev('tab_viewed', 'total', 'Tab views')], { breakdown: 'tab', from: '-30d', display: 'ActionsBarValue' })],
  ['Onboarding completion (app_open → onboarding_completed)', { kind: 'InsightVizNode', source: { kind: 'FunnelsQuery', series: [ev('app_open', undefined), ev('onboarding_completed', undefined)], dateRange: { date_from: '-30d' }, funnelsFilter: { funnelWindowInterval: 1, funnelWindowIntervalUnit: 'day' } } }],
  ['Plans views', trends([ev('plans_viewed', 'total', 'Plans views'), ev('plans_viewed', 'dau', 'Unique viewers')], { interval: 'week', from: '-90d' })],
]
for (const [, q] of INS) if (q.source.series) q.source.series.forEach(s => { if (s.math === undefined) delete s.math })
let dash = (await api(`${P}/dashboards/?limit=200`)).results.find(d => d.name === 'Softflow growth' && !d.deleted)
if (!dash) dash = await api(`${P}/dashboards/`, { method: 'POST', body: JSON.stringify({ name: 'Softflow growth', description: 'Anonymous usage (app_open = active). Test traffic ($viewport_width = 391) excluded. See docs/ANALYTICS.md.', pinned: true }) })
const have = new Set((dash.tiles || []).map(t => t.insight?.name))
for (const [name, query] of INS) { if (have.has(name)) continue; const i = await api(`${P}/insights/`, { method: 'POST', body: JSON.stringify({ name, query, dashboards: [dash.id] }) }); console.log('insight', i.short_id, name) }
console.log('DASHBOARD', `${H}/project/${proj.id}/dashboard/${dash.id}`)
