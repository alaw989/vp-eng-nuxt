/**
 * One voice for calls to action: one primary label and two band headlines at most.
 * Careers speaks to job seekers, so it keeps its own.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(__dirname, '../..')
const read = (file: string) => readFileSync(resolve(root, file), 'utf8')

const pages = (readdirSync(resolve(root, 'pages'), { recursive: true }) as string[])
  .filter(file => file.endsWith('.vue'))
  .map(file => `pages/${file}`)
const careers = 'pages/careers/index.vue'

const bands = pages.flatMap(file =>
  (read(file).match(/<CtaBlock\b[\s\S]*?\/>/g) ?? []).map(tag => ({ file, tag }))
)

describe('calls to action', () => {
  it('leaves the primary label to the CtaBlock default outside Careers', () => {
    const overridden = bands.filter(({ file, tag }) => file !== careers && tag.includes('primary-label'))
    expect(overridden.map(({ file }) => file)).toEqual([])
  })

  it('uses two headlines at most outside Careers', () => {
    const headlines = bands
      .filter(({ file }) => file !== careers)
      .map(({ tag }) => tag.match(/\sheadline="([^"]+)"/)?.[1])
    expect(headlines).not.toContain(undefined)
    expect(new Set(headlines).size).toBeLessThanOrEqual(2)
  })

  it('gives Careers a label for job seekers', () => {
    expect(bands.find(({ file }) => file === careers)?.tag).toContain('primary-label="Ask about careers"')
  })

  it.each(['pages/projects/[slug].vue', 'pages/services/[slug].vue'])('%s sidebar button says the same', (file) => {
    const links = read(file).match(/<NuxtLink\s+to="\/contact"[\s\S]*?<\/NuxtLink>/g) ?? []
    expect(links).toHaveLength(1)
    expect(links[0]).toContain('Send us your project')
  })
})
