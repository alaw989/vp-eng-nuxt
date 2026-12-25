/**
 * server/api/projects/[slug].get.ts serves only what WordPress returns
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const wpFetch = vi.fn()

async function handler() {
  const mod = await import('../../../../server/api/projects/[slug].get')
  return (mod.default as unknown as (event: object) => Promise<any>)({})
}

beforeEach(() => {
  vi.resetModules()
  wpFetch.mockReset()
  vi.stubGlobal('useRuntimeConfig', () => ({ wpApiUrl: 'https://cms.example.com/wp' }))
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('getRouterParam', () => 'i-95')
  vi.stubGlobal('setResponseStatus', vi.fn())
  vi.stubGlobal('createError', (input: { statusMessage: string }) => Object.assign(new Error(input.statusMessage), input))
  vi.stubGlobal('$fetch', wpFetch)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('GET /api/projects/[slug]', () => {
  it('returns the WordPress project', async () => {
    wpFetch.mockResolvedValue([{ slug: 'i-95' }])

    expect(await handler()).toEqual({ success: true, data: { slug: 'i-95' } })
  })

  it('reports an unknown slug as not found', async () => {
    wpFetch.mockResolvedValue([])

    expect(await handler()).toEqual({ success: false, error: 'Project not found' })
  })

  it('fails when the request fails, with no stand-in project', async () => {
    wpFetch.mockRejectedValue(new Error('fetch failed'))

    await expect(handler()).rejects.toMatchObject({ statusCode: 502 })
  })
})
