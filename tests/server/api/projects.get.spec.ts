/**
 * server/api/projects.get.ts serves only what WordPress returns
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const wpFetch = vi.fn()
let query: Record<string, string> = {}

async function handler() {
  const mod = await import('../../../server/api/projects.get')
  return (mod.default as unknown as (event: object) => Promise<any>)({})
}

beforeEach(() => {
  vi.resetModules()
  wpFetch.mockReset()
  query = {}
  vi.stubGlobal('useRuntimeConfig', () => ({ wpApiUrl: 'https://cms.example.com/wp' }))
  vi.stubGlobal('useStorage', () => ({ getItem: async () => null, setItem: async () => {} }))
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('getQuery', () => query)
  vi.stubGlobal('createError', (input: { statusMessage: string }) => Object.assign(new Error(input.statusMessage), input))
  vi.stubGlobal('$fetch', wpFetch)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('GET /api/projects', () => {
  it('returns the WordPress list unchanged', async () => {
    wpFetch.mockResolvedValue([{ slug: 'i-95' }])

    expect(await handler()).toEqual({ success: true, data: [{ slug: 'i-95' }] })
  })

  it.each([
    ['an empty list', []],
    ['no body', null],
    ['an HTML page', '<html></html>'],
  ])('fails on %s', async (_name, response) => {
    wpFetch.mockResolvedValue(response)

    await expect(handler()).rejects.toMatchObject({ statusCode: 502 })
  })

  it('fails when the request fails', async () => {
    wpFetch.mockRejectedValue(new Error('fetch failed'))

    await expect(handler()).rejects.toMatchObject({ statusCode: 502 })
  })

  it('lets a filtered request match nothing', async () => {
    query = { category: 'marine' }
    wpFetch.mockResolvedValue([])

    expect(await handler()).toEqual({ success: true, data: [] })
  })
})
