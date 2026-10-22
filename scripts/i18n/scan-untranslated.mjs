import { parse } from '@babel/parser'; import tm from '@babel/traverse'; import fs from 'fs'
const traverse = tm.default
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`])
for (const f of walk('src').filter(f => /\.jsx$/.test(f))) {
  const ast = parse(fs.readFileSync(f, 'utf8'), { sourceType: 'module', plugins: ['jsx'] })
  traverse(ast, { JSXText(p) { const t = p.node.value.trim(); if (/[A-Za-z]{3,}/.test(t)) console.log(f, p.node.loc.start.line, 'TEXT', t.slice(0, 60)) },
    JSXAttribute(p) { const n = p.node.name.name; if (['aria-label', 'alt', 'title', 'placeholder', 'label', 'sub'].includes(n) && p.node.value?.type === 'StringLiteral' && /[A-Za-z]{3,}/.test(p.node.value.value)) console.log(f, p.node.loc.start.line, 'ATTR', n, p.node.value.value.slice(0, 60)) } })
}
