/**
 * The sitemap lists only projects the CMS sent. A build that cannot read them
 * fails; a browser that cannot shows none.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, Suspense } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import SitemapPage from '../sitemap.vue'

const api = vi.hoisted(() => ({ result: {} as { projects: any[], error: Error | null } }))

vi.stubGlobal('usePageMeta', () => {})
vi.stubGlobal('useInternalServices', async () => ({ services: [] }))
const useInternalProjects = vi.fn(async (_page?: number, _perPage?: number) => api.result)
vi.stubGlobal('useInternalProjects', useInternalProjects)
vi.stubGlobal('createError', (options: { statusMessage: string }) => new Error(options.statusMessage))

async function render(projects: any[], error: Error | null = null) {
  api.result = { projects, error }
  const thrown: string[] = []
  const wrapper = mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(SitemapPage) }) }), {
    global: {
      config: { errorHandler: e => thrown.push((e as Error).message) },
      stubs: { AppSection: { template: '<section><slot /></section>' }, AppBreadcrumbs: true, Icon: true, NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
    },
  })
  await flushPromises()
  return { wrapper, thrown }
}

const project = { slug: 's-101', title: { rendered: 's-101' } }

describe('sitemap projects', () => {
  afterEach(() => {
    delete (globalThis as any).__prerender
    vi.restoreAllMocks()
  })

  it.each([
    ['the read fails', [], new Error('502')],
    ['the list is empty', [], null],
  ])('stops the build when %s', async (_name, projects, error) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    ;(globalThis as any).__prerender = true
    const { thrown } = await render(projects, error)
    expect(thrown).toContain('Could not read the project list')
  })

  it('builds with the projects it read', async () => {
    ;(globalThis as any).__prerender = true
    const { wrapper, thrown } = await render([project])
    expect(thrown).toEqual([])
    expect(wrapper.text()).toContain('s-101')
  })

  it('does not break in the browser when the read fails', async () => {
    const { wrapper, thrown } = await render([], new Error('offline'))
    expect(thrown).toEqual([])
    expect(wrapper.find('h1').text()).toBe('Site Map')
  })

  it('asks for every project, not just the first page', async () => {
    await render([project])
    expect(useInternalProjects).toHaveBeenLastCalledWith(1, 100)
  })
})

describe('sitemap links', () => {
  it('gives every link a destination', async () => {
    const { wrapper } = await render([project])
    const links = wrapper.findAll('a')
    expect(links.length).toBeGreaterThan(9)
    expect(links.filter(a => !a.attributes('href')).map(a => a.text())).toEqual([])
    const hrefs = links.map(a => a.attributes('href'))
    expect(hrefs).toEqual(expect.arrayContaining(['/services', '/projects', '/careers', '/contact']))
  })
})
