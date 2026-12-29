#!/usr/bin/env node
// Lists the English sentences each language still lacks, and translations no page uses any more.
//   pnpm i18n:check           counts, and exits 1 when something is missing
//   pnpm i18n:check el        prints the missing sentences for Greek as JSON, ready to fill in
// Journal articles are left out: they are translated once their English is final (see README).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
const keys = new Set()

// 1. t('…') in the code
const calls = new Set(['t', 'tr'])
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : /\.tsx?$/.test(f) ? [join(dir, f)] : []))
for (const file of walk('src')) {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const texts = (n) => (ts.isStringLiteralLike(n) ? keys.add(n.text) : ts.isConditionalExpression(n) ? (texts(n.whenTrue), texts(n.whenFalse)) : ts.isParenthesizedExpression(n) ? texts(n.expression) : 0)
  const visit = (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && calls.has(n.expression.text) && n.arguments[0]) texts(n.arguments[0])
    ts.forEachChild(n, visit)
  }
  visit(sf)
}

// words the code looks up from a list
for (const k of ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Interior', 'Balconies', 'Bathrooms', 'Future projects', 'Telegram', 'm²']) keys.add(k)

// 2. every text in content/, with the same rules as localize() in src/lib/i18n.ts
const codes = new Set(readFileSync('src/lib/i18n.ts', 'utf8').match(/const CODES = new Set\(\[(.*?)\]\)/s)[1].match(/[\w]+/g))
const words = (v, key = '') => {
  if (codes.has(key) || key.startsWith('_')) return
  if (typeof v === 'string') {
    if (/\p{L}{2}/u.test(v) && !/^(\/|https?:|#)/.test(v)) keys.add(v)
  } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) words(x, Array.isArray(v) ? key : k)
}
for (const f of ['pages', 'projects', 'residences', 'settings', 'construction', 'tours']) words(json(`content/${f}.json`))

const only = process.argv[2]
let bad = 0
for (const l of json('content/settings.json').languages.filter((x) => x !== 'en' && (!only || x === only))) {
  const dict = json(`content/i18n/${l}.json`)
  const same = new Set(dict._same ?? []) // names and codes that stay as they are
  const missing = [...keys].filter((k) => !(k in dict) && !same.has(k))
  const unused = Object.keys(dict).filter((k) => k !== '_same' && !keys.has(k))
  // {placeholders} and *marks* must survive
  const broken = Object.entries(dict).filter(([k, w]) => {
    if (k === '_same') return false
    return (typeof w === 'string' ? [w] : Object.values(w)).some((x) => [...x.matchAll(/\{(\w+)\}/g)].some(([m, n]) => n !== 'n' && !k.toLowerCase().includes(m.toLowerCase()) && !k.includes(m.replace('N}', '}'))) || (x.match(/\*/g) ?? []).length % 2)
  })
  if (only) console.log(JSON.stringify(Object.fromEntries(missing.map((k) => [k, ''])), null, 1))
  else {
    console.log(`${l}: ${keys.size - missing.length} of ${keys.size} translated, ${missing.length} missing, ${unused.length} unused, ${broken.length} broken`)
    for (const [k] of broken) console.log('  broken:', k)
    for (const k of unused) console.log('  unused:', k)
  }
  bad += missing.length + broken.length
}
if (!only && bad) process.exit(1)
