import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'

// Stamp the build so the running app can say which commit it came from. The service worker
// keeps serving the cached bundle until every tab is closed, so a stale client is possible;
// the SHA tells a missing feature apart from an out-of-date client.
function buildSha() {
  try { return execSync('git rev-parse --short HEAD').toString().trim(); }
  catch { return (process.env.GITHUB_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'unknown').slice(0, 7); }
}

// Runs inside the browser as dist/sw.js. Written as a function so it can be read here and
// emitted as text; CACHE_PREFIX, VERSION, FILES, LATER and INDEX_PATH are injected above it by the plugin.
// FILES is the app itself, [path, hash] each, kept from the first visit. LATER is the sound of Stage 2 onwards, by folder:
// it is fetched when the app asks for that Stage (ADR 0013).
function serviceWorkerMain() {
  const CACHE = CACHE_PREFIX + VERSION
  const SCOPE = self.registration.scope
  const INDEX = new URL(INDEX_PATH, SCOPE).href
  const urlOf = (f) => new URL(f, SCOPE).href
  const later = new Set(Object.values(LATER).flat().map(([f]) => urlOf(f)))

  // Copies a file from an older version's cache if its content has not changed. True if it did.
  async function keepOld(cache, old, [file, hash]) {
    for (const o of old) {
      const res = await o.match(urlOf(file))
      if (!res) continue
      const sum = await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer())
      const hex = [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('')
      if (!hex.startsWith(hash)) continue
      await cache.put(urlOf(file), res)
      return true
    }
    return false
  }
  // Runs `job` over the list, a few at a time.
  async function few(list, n, job) {
    const queue = [...list]
    await Promise.all(Array.from({ length: n }, async () => { while (queue.length) await job(queue.shift()) }))
  }

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE)
      const names = (await caches.keys()).filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE)
      const old = await Promise.all(names.map((k) => caches.open(k)))
      await few(FILES, 12, async (f) => {
        if (!(await keepOld(cache, old, f))) await cache.add(new Request(urlOf(f[0]), { cache: 'reload' }))
      })
      if (old.length) await few(Object.values(LATER).flat(), 12, (f) => keepOld(cache, old, f))
      // First install only. An update waits until every tab running the old version is closed.
      if (!self.registration.active) self.skipWaiting()
    })())
  })

  self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
      const keys = await caches.keys()
      await Promise.all(keys
        .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE)
        .map((k) => caches.delete(k)))
      await self.clients.claim()
    })())
  })

  // The app names the Stages whose sound it wants (['s2']). Missing clips are fetched, four at a time.
  // One that fails is left for the next time the app asks.
  self.addEventListener('message', (event) => {
    const want = (event.data && event.data.sound) || []
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE)
      await few(want.flatMap((s) => LATER[s] || []), 4, async ([f]) => {
        if (!(await cache.match(urlOf(f)))) await cache.add(new Request(urlOf(f), { cache: 'reload' })).catch(() => {})
      })
    })())
  })

  // Answer a Range request from a full cached file. Safari asks for audio in ranges.
  async function sliceRange(res, rangeHeader) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim())
    if (!m || (m[1] === '' && m[2] === '')) return res
    const body = await res.arrayBuffer()
    const size = body.byteLength
    let start
    let end
    if (m[1] === '') {
      const suffix = parseInt(m[2], 10)
      start = Math.max(size - suffix, 0)
      end = size - 1
    } else {
      start = parseInt(m[1], 10)
      end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1)
    }
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    }
    const part = body.slice(start, end + 1)
    return new Response(part, {
      status: 206,
      headers: {
        'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Content-Length': String(part.byteLength),
        'Accept-Ranges': 'bytes',
      },
    })
  }

  async function cacheFirst(req) {
    const hit = await caches.match(req.url, { cacheName: CACHE })
    if (hit) {
      const range = req.headers.get('range')
      return range ? sliceRange(hit, range) : hit
    }
    if (!later.has(req.url)) return fetch(req)
    // A clip that has not been downloaded yet: fetch the whole file, keep it, and answer from it.
    const res = await fetch(req.url)
    if (res.status !== 200) return res
    const cache = await caches.open(CACHE)
    await cache.put(req.url, res.clone()).catch(() => {})
    const range = req.headers.get('range')
    return range ? sliceRange(res, range) : res
  }

  async function navigate(req) {
    const shell = await caches.match(INDEX, { cacheName: CACHE })
    return shell || fetch(req)
  }

  self.addEventListener('fetch', (event) => {
    const req = event.request
    if (req.method !== 'GET') return
    if (!req.url.startsWith(SCOPE)) return
    event.respondWith(req.mode === 'navigate' ? navigate(req) : cacheFirst(req))
  })
}

// Build-only: list every emitted file, hash their contents into a version, and write dist/sw.js.
// The licence text and source maps are not precached.
function serviceWorkerPlugin() {
  let base = '/'
  let outDir = 'dist'
  const isExcluded = (rel) =>
    rel === 'sw.js' || rel.endsWith('.map') || /(^|\/)(OFL|LICEN[CS]E)[^/]*$/i.test(rel)
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    return e.isDirectory() ? walk(p) : [p]
  })
  return {
    name: 'magyar-service-worker',
    apply: 'build',
    configResolved(config) {
      base = config.base
      outDir = config.build.outDir
    },
    closeBundle() {
      const root = join(process.cwd(), outDir)
      const files = walk(root)
        .map((abs) => ({ abs, rel: relative(root, abs).split(sep).join(posix.sep) }))
        .filter((f) => !isExcluded(f.rel))
        .sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0))
      const hash = createHash('sha256'), core = [], later = {}
      for (const f of files) {
        const sum = createHash('sha256').update(readFileSync(f.abs)).digest('hex')
        hash.update(`${f.rel}\0${sum}\0`)
        const stage = /^audio\/(s\d+)\//.exec(f.rel)
        ;(stage ? (later[stage[1]] ||= []) : core).push([f.rel, sum.slice(0, 16)])
      }
      const version = hash.digest('hex').slice(0, 12)
      const config = [
        `const CACHE_PREFIX = 'magyar-otthon-';`,
        `const VERSION = ${JSON.stringify(version)};`,
        `const FILES = ${JSON.stringify(core)};`,
        `const LATER = ${JSON.stringify(later)};`,
        `const INDEX_PATH = 'index.html';`,
      ].join('\n')
      writeFileSync(join(root, 'sw.js'), `${config}\n(${serviceWorkerMain.toString()})();\n`)
      console.log(`[sw] ${core.length} files, then ${Object.entries(later).map(([k, v]) => `${v.length} for ${k}`).join(', ') || 'none'}, version ${version}, base ${base}`)
    },
  }
}

// Test site only: its own name and icon, so it can be told apart from the live app on a phone's home screen.
// Each "-test" icon in art/test-icon/ stands in for the "-tulip" one in public/. Must run before the service worker plugin,
// which lists and hashes the finished files.
function testSiteLook() {
  let outDir = 'dist'
  const testIcons = (text) => text.replaceAll('-tulip', '-test')
  return {
    name: 'magyar-test-site-look',
    apply: (_, { mode }) => mode === 'accounts-test',
    configResolved(config) { outDir = config.build.outDir },
    transformIndexHtml: (html) => testIcons(html).replaceAll('Magyar Otthon', 'Magyar TEST'),
    closeBundle() {
      const root = join(process.cwd(), outDir), file = join(root, 'manifest.json')
      cpSync(join(process.cwd(), 'art/test-icon'), root, { recursive: true })
      const manifest = JSON.parse(testIcons(readFileSync(file, 'utf8')))
      writeFileSync(file, JSON.stringify({ ...manifest, name: 'Magyar TEST', short_name: 'Magyar TEST' }, null, 2))
    },
  }
}

export default defineConfig({
  plugins: [react(), testSiteLook(), serviceWorkerPlugin()],
  base: '/MagyarOtthon/',
  // Stages 1 and 2 get a file of their own. The later Stages' files refer to it, so if it were part of the app's own file,
  // every small fix would change all their names and each phone would fetch every lesson again (ADR 0016).
  build: { rollupOptions: { output: { manualChunks: (id) => (/content\/(stage-\d|built\/stage-2)\.mjs$/.test(id) ? 'stages-1-2' : undefined) } } },
  define: {
    __BUILD_SHA__: JSON.stringify(buildSha()),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
})
