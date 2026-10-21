// One-off codemod: wraps user-facing strings in tx(). Run once; review diff.
import { parse } from '@babel/parser'
import traverseM from '@babel/traverse'
import MagicString from 'magic-string'
import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process'
const traverse = traverseM.default
const SKIP_FILES = /i18n|locales|main\.jsx|brand\.js|Gen\b/
const files = execSync("git ls-files src | grep -E '\\.(jsx?)$'").toString().trim().split('\n').filter(f => !SKIP_FILES.test(f))
const TEXT_KEYS = new Set('t why title b alt sub q h d name short line sum try label n time fb g body energy easy benefit season days len hormones err text dialogTitle epubLabel license done tip desc cta hint caption msg note'.split(' '))
const TEXT_ATTRS = new Set('aria-label title sub label h alt placeholder unit hint tag meta b done aria-valuetext'.split(' '))
const NONTEXT_ATTRS = new Set('className fill d role stroke strokeLinecap strokeLinejoin mode key decoding initial animate to type target rel data-shot group href id src layoutId aria-live loading tint stopColor textAnchor accept ring drag aria-controls k w aria-modal transform aria-haspopup capture inputMode autoComplete enterKeyHint exit controls c reducedMotion fetchpriority aria-atomic viewBox style'.split(' '))
const BAD_CALLEES = /^(getItem|setItem|removeItem|querySelector|querySelectorAll|getElementById|addEventListener|removeEventListener|dispatchEvent|matchMedia|includes|indexOf|startsWith|endsWith|fetch|split|replace|join|createElement|setAttribute|getAttribute|has|get|set|delete|log|warn|error|require|tx|test|match|scrollTo|postMessage|open|toLocaleDateString|toLocaleTimeString|DateTimeFormat|NumberFormat)$/
const classy = s => { const w = s.trim().split(/\s+/); return w.filter(x => /[-:\[\]\/]/.test(x) && /^[!a-z0-9:\[\]\-\/.%#(),_&>~=+*]+$/.test(x)).length >= Math.max(1, w.length / 2) }
const prose = s => /[A-Za-z]{2}/.test(s) && !/^(https?:|\/|#|data:|mailto:)/.test(s.trim()) && !classy(s) && !/^[\w.-]+\.(webp|jpg|png|svg|json|epub|mp3|js)$/.test(s) && !/(gradient|rgba?\(|calc\(|blur\(|translate|cubic-bezier)/.test(s) && (/\s/.test(s.trim()) || /[.!?…]$/.test(s))
const lit = v => JSON.stringify(v)
const hasJSX = n => { let f = false; const walk = x => { if (!x || f || typeof x !== 'object') return; if (x.type === 'JSXElement' || x.type === 'JSXFragment') { f = true; return } for (const k in x) if (k !== 'loc' && k !== 'start' && k !== 'end') { const v = x[k]; Array.isArray(v) ? v.forEach(walk) : (v && typeof v === 'object' && v.type && walk(v)) } }; walk(n); return f }
const jsxTextVal = raw => { const lines = raw.split(/\r\n|\n|\r/); let out = []; lines.forEach((l, i) => { let s = l.replace(/\t/g, ' '); if (i) s = s.replace(/^\s+/, ''); if (i < lines.length - 1) s = s.replace(/\s+$/, ''); if (s) out.push(s) }); return out.join(' ').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&rsquo;/g, '’').replace(/&mdash;/g, '—').replace(/&middot;/g, '·') }
let total = 0
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'); const ms0 = new MagicString(src); const R = []
  const ms = { overwrite(a, b, t) { if (R.some(([x, y]) => a < y && b > x)) return; R.push([a, b]); ms0.overwrite(a, b, t) }, prepend: t => ms0.prepend(t), toString: () => ms0.toString() }
  let ast; try { ast = parse(src, { sourceType: 'module', plugins: ['jsx'] }) } catch (e) { console.error('parse', f, e.message); continue }
  const done = new Set(); let n = 0
  const wrapLit = (node, v) => { if (done.has(node.start)) return; done.add(node.start); ms.overwrite(node.start, node.end, `tx(${lit(v)})`); n++ }
  traverse(ast, {
    JSXElement(p) { handleChildren(p.node.children) }, JSXFragment(p) { handleChildren(p.node.children) },
    JSXAttribute(p) { const name = p.node.name.name, v = p.node.value; if (!v || NONTEXT_ATTRS.has(name)) return
      if (v.type === 'StringLiteral' && /[A-Za-z]/.test(v.value) && (TEXT_ATTRS.has(name) || prose(v.value))) { done.add(v.start); ms.overwrite(v.start, v.end, `{tx(${lit(v.value)})}`); n++ }
      else if (v.type === 'JSXExpressionContainer' && TEXT_ATTRS.has(name)) p.traverse({ StringLiteral(q) { if (/[A-Za-z]/.test(q.node.value) && !badParent(q)) wrapLit(q.node, q.node.value) }, TemplateLiteral(q) { tmpl(q, true) } }) },
    StringLiteral(p) { const v = p.node.value; if (done.has(p.node.start) || !/[A-Za-z]/.test(v)) return; if (badParent(p)) return
      const pp = p.parent
      if (pp.type === 'JSXAttribute') return
      if (pp.type === 'ObjectProperty' && pp.value === p.node) { const k = pp.key.name ?? pp.key.value; if (TEXT_KEYS.has(k) || (pp.key.type === 'StringLiteral' && prose(v))) { if (k === 'name' && !/\s/.test(v)) return; wrapLit(p.node, v) } return }
      if (inJsxChildExpr(p) ? /[A-Za-z]/.test(v) && !classy(v) && !/^(https?:|\/)/.test(v) : prose(v)) wrapLit(p.node, v) },
    TemplateLiteral(p) { tmpl(p, false) },
  })
  function inAttrNonText(p) { let q = p.parentPath; while (q) { if (q.node.type === 'JSXAttribute') return !TEXT_ATTRS.has(q.node.name.name); if (q.node.type === 'JSXElement') return false; q = q.parentPath } return false }
  function inJsxChildExpr(p) { let q = p.parentPath; while (q) { if (q.node.type === 'JSXAttribute') return false; if (q.node.type === 'JSXExpressionContainer') return q.parent.type === 'JSXElement' || q.parent.type === 'JSXFragment'; if (/Function|ObjectExpression/.test(q.node.type)) return false; q = q.parentPath } return false }
  function badParent(p) { const pp = p.parent
    if (inAttrNonText(p)) return true
    if (/Import|Export(Named|All)Declaration/.test(pp.type) || pp.type === 'TaggedTemplateExpression') return true
    if (pp.type === 'ObjectProperty' && pp.key === p.node) return true
    if (pp.type === 'MemberExpression' || pp.type === 'OptionalMemberExpression') return true
    if (pp.type === 'BinaryExpression' || pp.type === 'SwitchCase' || pp.type === 'AssignmentPattern' && false) return true
    if ((pp.type === 'CallExpression' || pp.type === 'NewExpression' || pp.type === 'OptionalCallExpression')) { const c = pp.callee; const nm = c.name || c.property?.name; if (nm && BAD_CALLEES.test(nm)) return true; if (nm === 'CustomEvent' || nm === 'Event' || nm === 'Error') return true }
    if (pp.type === 'ArrayExpression') { const g = p.parentPath.parent; if (g.type === 'CallExpression' && /^(useState|includes)$/.test(g.callee.name || g.callee.property?.name || '')) return true }
    if (pp.type === 'VariableDeclarator' && /^[A-Z_]+$/.test(pp.id.name || '') && !/\s/.test(p.node.value)) return true
    return false }
  function tmpl(p, force) { const node = p.node; if (done.has(node.start) || p.parent.type === 'TaggedTemplateExpression' || inAttrNonText(p)) return
    const text = node.quasis.map(q => q.value.cooked).join('{}'); const bare = node.quasis.map(q => q.value.cooked).join(' ')
    if (badParent(p)) return
    if (!(force || inJsxChildExpr(p) ? /[A-Za-z]{2}/.test(bare) && !classy(bare) : prose(bare))) return
    if (/^(https?:|\/)|\.(webp|jpg|png)/.test(text) || classy(bare)) return
    let key = '', args = []; node.quasis.forEach((q, i) => { key += q.value.cooked; if (i < node.expressions.length) { key += `{${i}}`; args.push(src.slice(node.expressions[i].start, node.expressions[i].end)) } })
    done.add(node.start); node.expressions.forEach(e => p.get('expressions').forEach(x => x.skip())); ms.overwrite(node.start, node.end, args.length ? `tx(${lit(key)}, [${args.join(', ')}])` : `tx(${lit(key)})`); n++; p.skip() }
  function handleChildren(ch) { let run = []
    const flush = () => { if (run.some(c => c.type === 'JSXText' && /[A-Za-z]/.test(c.value)) ) { let key = '', args = []
        run.forEach(c => { if (c.type === 'JSXText') key += jsxTextVal(c.extra?.raw ?? c.value); else { key += `{${args.length}}`; args.push(src.slice(c.expression.start, c.expression.end)) } })
        const lead = key.match(/^\s*/)[0], trail = key.match(/\s*$/)[0]; const k = key.trim()
        if (k) { const s = run[0].start, e = run[run.length - 1].end; run.forEach(c => done.add(c.start))
          ms.overwrite(s, e, `${lead ? '{' + lit(lead) + '}' : ''}{tx(${lit(k)}${args.length ? ', [' + args.join(', ') + ']' : ''})}${trail ? '{' + lit(trail) + '}' : ''}`); n++ } }
      run = [] }
    for (const c of ch) { if (c.type === 'JSXText' || (c.type === 'JSXExpressionContainer' && c.expression.type !== 'JSXEmptyExpression' && !hasJSX(c.expression) && run.length && /[A-Za-z]/.test(run.map(r => r.value || '').join('')))) run.push(c)
      else if (c.type === 'JSXExpressionContainer' && !hasJSX(c.expression) && c.expression.type !== 'JSXEmptyExpression') { flush(); run.push(c) }
      else flush() }
    // trim leading/trailing exprs with no adjacent text
    flush() }
  if (n) { const rel = path.relative(path.dirname(f), 'src/i18n.js').replace(/\\/g, '/'); const imp = `import { tx } from '${rel.startsWith('.') ? rel : './' + rel}'\n`
    ms.prepend(imp); fs.writeFileSync(f, ms.toString()); total += n; console.log(f, n) }
}
console.log('total', total)
