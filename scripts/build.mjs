#!/usr/bin/env node
// Builds the site once per language in content/settings.json ("languages") and puts them together in out/:
// English at the root, the others in out/el, out/ru and out/ar. Pictures and icons are shared from the root.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'

const { languages } = JSON.parse(readFileSync('content/settings.json', 'utf8'))
const others = languages.filter((l) => l !== 'en')

const build = (locale) => {
  console.log(`\n── ${locale} ──`)
  const r = spawnSync('next', ['build'], { stdio: 'inherit', shell: true, env: { ...process.env, NEXT_PUBLIC_LOCALE: locale } })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

for (const l of others) {
  build(l)
  // shared files are served from the root, and there is one sitemap and one robots.txt for the whole site
  for (const f of [...readdirSync('public'), 'sitemap.xml', 'robots.txt']) rmSync(`out/${f}`, { recursive: true, force: true })
  rmSync(`out-${l}`, { recursive: true, force: true })
  renameSync('out', `out-${l}`)
}
build('en')
for (const l of others) {
  if (existsSync(`out/${l}`)) throw new Error(`a page is called /${l}/, which is a language address`)
  cpSync(`out-${l}`, `out/${l}`, { recursive: true })
  rmSync(`out-${l}`, { recursive: true, force: true })
}
