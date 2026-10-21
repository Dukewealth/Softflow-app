import { parse } from '@babel/parser'
import traverseM from '@babel/traverse'
import fs from 'fs'; import { execSync } from 'child_process'
const traverse = traverseM.default
const files = execSync("git ls-files src | grep -E '\\.(jsx?|mjs)$'").toString().trim().split('\n')
const keys = {}, attrs = {}
for (const f of files) {
  const ast = parse(fs.readFileSync(f,'utf8'), { sourceType:'module', plugins:['jsx'] })
  traverse(ast, {
    StringLiteral(p) { const v=p.node.value; if(!/[A-Za-z]/.test(v)) return
      const pp=p.parent
      if (pp.type==='ObjectProperty' && pp.value===p.node) { const k=pp.key.name||pp.key.value; (keys[k]??=[]).push(v.slice(0,30)) }
      if (pp.type==='JSXAttribute') { const k=pp.name.name; (attrs[k]??=[]).push(v.slice(0,30)) } }
  })
}
const show=o=>Object.entries(o).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>`${k}(${v.length}): ${[...new Set(v)].slice(0,4).join(' | ')}`).join('\n')
console.log('== OBJ KEYS\n'+show(keys)); console.log('\n== ATTRS\n'+show(attrs))
