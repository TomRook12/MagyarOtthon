import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'

// Stamp the build so the running app can say which commit it came from. The service worker
// keeps serving the cached bundle until every tab is closed, so a stale client is possible;
// the SHA tells a missing feature apart from an out-of-date client.
function buildSha() {
  try { return execSync('git rev-parse --short HEAD').toString().trim(); }
  catch { return (process.env.GITHUB_SHA || 'unknown').slice(0, 7); }
}

// Runs inside the browser as dist/sw.js. Written as a function so it can be read here and
// emitted as text; CACHE_PREFIX, VERSION, FILES and INDEX are injected above it by the plugin.
function serviceWorkerMain() {
  const CACHE = CACHE_PREFIX + VERSION
  const SCOPE = self.registration.scope
  const INDEX = new URL(INDEX_PATH, SCOPE).href
  const precacheUrls = FILES.map((f) => new URL(f, SCOPE).href)

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE)
      await Promise.all(precacheUrls.map((url) => cache.add(new Request(url, { cache: 'reload' }))))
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
    return fetch(req)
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
      const hash = createHash('sha256')
      for (const f of files) {
        hash.update(f.rel + '\0')
        hash.update(readFileSync(f.abs))
        hash.update('\0')
      }
      const version = hash.digest('hex').slice(0, 12)
      const config = [
        `const CACHE_PREFIX = 'magyar-otthon-';`,
        `const VERSION = ${JSON.stringify(version)};`,
        `const FILES = ${JSON.stringify(files.map((f) => f.rel))};`,
        `const INDEX_PATH = 'index.html';`,
      ].join('\n')
      writeFileSync(join(root, 'sw.js'), `${config}\n(${serviceWorkerMain.toString()})();\n`)
      console.log(`[sw] ${files.length} files, version ${version}, base ${base}`)
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorkerPlugin()],
  base: '/MagyarOtthon/',
  define: {
    __BUILD_SHA__: JSON.stringify(buildSha()),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
})
