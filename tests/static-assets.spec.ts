/**
 * Every /images/... path hardcoded in the source must exist in public/.
 * A missing file fails `nuxt generate` (IPX 404) or ships a broken image.
 */
import { describe, it, expect, vi } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { getManifest } from 'workbox-build'

const ROOT = join(__dirname, '..')
const SCAN_DIRS = ['pages', 'components', 'layouts', 'composables', 'utils', 'server']

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path)
    return /\.(vue|ts)$/.test(name) ? [path] : []
  })
}

const IMAGE_PATH = /(?<![\w$}])\/images\/[\w\-./]+\.(?:jpe?g|png|webp|avif|svg|gif)/g

const references = SCAN_DIRS.flatMap(d => sourceFiles(join(ROOT, d))).flatMap((file) => {
  const text = readFileSync(file, 'utf8')
  return [...new Set(text.match(IMAGE_PATH) || [])].map(path => ({ file: relative(ROOT, file), path }))
})

describe('static image references', () => {
  it('finds image references to check', () => {
    expect(references.length).toBeGreaterThan(10)
  })

  it('every referenced /images/ file exists in public/', () => {
    const missing = references
      .filter(({ path }) => !existsSync(join(ROOT, 'public', path)))
      .map(({ file, path }) => `${file}: ${path}`)
    expect(missing).toEqual([])
  })
})

describe('vector logo', () => {
  const file = join(ROOT, 'public/images/vp-logo.svg')

  it('is a small SVG of outlines only, at the proportions of the PNG it replaces', () => {
    const svg = readFileSync(file, 'utf8')
    const png = readFileSync(join(ROOT, 'public/images/vp-logo.png'))
    const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)]
    expect(svg).toContain(`width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`)
    // No <text>, so no font stands in for the lettering, and no embedded raster
    expect([...new Set([...svg.matchAll(/<([a-zA-Z][\w:-]*)/g)].map(m => m[1]))]).toEqual(['svg', 'path'])
    expect(statSync(file).size).toBeLessThan(10_000)
  })
})

describe('images other sites load', () => {
  // The old share images were SVG text named .jpg, so shared links had no picture
  it('are real JPEG and PNG files', () => {
    const share = readFileSync(join(ROOT, 'public/images/og-default.jpg'))
    expect(share.subarray(0, 3).toString('hex')).toBe('ffd8ff')
    const logo = readFileSync(join(ROOT, 'public/images/vp-logo-navy.png'))
    expect(logo.subarray(1, 4).toString()).toBe('PNG')
  })
})

describe('service worker precache', () => {
  // Runs Workbox's own matching over a stand-in for the generated site
  async function precached(files: string[]) {
    vi.stubGlobal('defineNuxtConfig', (config: unknown) => config)
    const { default: config } = await import('../nuxt.config')
    vi.unstubAllGlobals()
    const { globPatterns, globIgnores } = (config as any).pwa.workbox
    const dir = mkdtempSync(join(tmpdir(), 'precache-'))
    try {
      for (const file of files) {
        mkdirSync(dirname(join(dir, file)), { recursive: true })
        writeFileSync(join(dir, file), 'x')
      }
      // @vite-pwa/nuxt adds the payload pattern itself
      const { manifestEntries } = await getManifest({
        globDirectory: dir,
        globPatterns: [...globPatterns, '**/_payload.json'],
        globIgnores,
      })
      return manifestEntries!.map(e => (typeof e === 'string' ? e : e.url)).sort()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }

  it('keeps the app shell and offline page, not photos or detail pages', async () => {
    const shell = [
      '_nuxt/entry.js',
      'images/vp-logo.svg',
      'offline/index.html',
      'projects/_payload.json',
      'projects/index.html',
      'services/index.html',
    ]
    const onDemand = [
      '_ipx/w_800/images/hero/a.jpg',
      'images/hero-1.jpg',
      'images/logo.png',
      'images/logo.svg',
      'images/vp-logo.png',
      'images/team/a.jpg',
      'projects/a/_payload.json',
      'projects/a/index.html',
      'services/a/index.html',
    ]
    expect(await precached([...shell, ...onDemand])).toEqual(shell.sort())
  })
})

describe('service worker image rules', () => {
  // The first rule to claim an image request, matched as Workbox's router does
  async function ruleFor(address: string) {
    vi.stubGlobal('defineNuxtConfig', (config: unknown) => config)
    const { default: config } = await import('../nuxt.config')
    vi.unstubAllGlobals()
    const url = new URL(address, 'https://vp-associates.com')
    const sameOrigin = url.origin === 'https://vp-associates.com'
    const rule = (config as any).pwa.workbox.runtimeCaching.find(({ urlPattern }: any) => {
      if (typeof urlPattern === 'function') {
        // The generated worker gets only the function's source, so rebuild it from that
        const match = new Function(`return (${urlPattern})`)()
        return match({ url, sameOrigin, request: { mode: 'no-cors' } })
      }
      const found = urlPattern.exec(url.href)
      return found !== null && (sameOrigin || found.index === 0)
    })
    return rule && { handler: rule.handler, ...rule.options }
  }

  it.each([
    '/images/team/a.jpg',
    '/images/hero-1.webp',
    '/_ipx/w_800&f_webp/images/hero/a.jpg',
  ])('refreshes %s behind the cached copy', async (path) => {
    expect(await ruleFor(path)).toMatchObject({
      handler: 'StaleWhileRevalidate',
      cacheName: 'site-image-cache',
      // Otherwise the HTTP cache answers the refresh with the old photo
      fetchOptions: { cache: 'no-cache' },
    })
  })

  it('leaves other images cache-first', async () => {
    expect(await ruleFor('/icons/icon-192.png')).toMatchObject({ handler: 'CacheFirst', cacheName: 'image-cache' })
    expect(await ruleFor('https://cms.vp-associates.com/images/a.jpg')).toBeUndefined()
  })
})

describe('new versions of the site', () => {
  it('wait for the visitor instead of reloading an open page', () => {
    const config = readFileSync(join(ROOT, 'nuxt.config.ts'), 'utf8')

    expect(config).toContain("registerType: 'prompt'")
    expect(config).not.toMatch(/skipWaiting:\s*true/)
  })
})
