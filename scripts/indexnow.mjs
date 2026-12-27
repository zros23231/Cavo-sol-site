#!/usr/bin/env node
// Tells Bing, Yandex and the other IndexNow search engines that the site's pages changed, so they come
// back within days instead of weeks. Google does not take part: it reads the sitemap on its own.
//
//   node scripts/indexnow.mjs          sends every page in the live sitemap
//   node scripts/indexnow.mjs --dry    only lists them
//
// Runs by itself after a content change goes live (.github/workflows/indexnow.yml).
import { readdirSync } from 'node:fs'

const SITE = 'https://cavosol.com.cy'
const key = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4)
if (!key) throw new Error('the IndexNow key file is missing from public/')

const get = async (url) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${url} answered ${r.status}`)
  return r.text()
}

const urlList = [...(await get(`${SITE}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urlList.length) throw new Error('the live sitemap is empty')
console.log(`${urlList.length} pages`)

if (process.argv.includes('--dry')) console.log(urlList.join('\n'))
else {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList }),
  })
  console.log(`IndexNow answered ${r.status}`)
  if (!r.ok) throw new Error(await r.text())
}
