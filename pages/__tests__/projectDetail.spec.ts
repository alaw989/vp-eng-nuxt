/**
 * The project page says nothing where the CMS says nothing: no other job's
 * drawing, no default services, no stand-in subtitle, no empty overview.
 */
import { describe, it, expect, vi } from 'vitest'
import { defineComponent, h, Suspense, computed, ref, watchEffect } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import PageBanner from '../../components/PageBanner.vue'
import ProjectPage from '../projects/[slug].vue'

// What the CMS answers; each read runs the page's transform as useFetch does
const api = vi.hoisted(() => ({ body: [] as unknown, down: false, slug: 's-101' }))

vi.mock('#app', () => ({
  useFetch: async (_url: string, options: { transform: (body: unknown) => unknown }) => {
    const data = ref<unknown>()
    const error = ref<unknown>(null)
    const refresh = async () => {
      try {
        if (api.down) throw new Error('offline')
        data.value = options.transform(api.body)
        error.value = null
      }
      catch (e) {
        data.value = undefined
        error.value = e
      }
    }
    await refresh()
    return { data, error, pending: ref(false), refresh }
  },
  useRoute: () => ({ params: { slug: api.slug } }),
  useRuntimeConfig: () => ({ public: { wpApiUrl: '/wp' } }),
}))

vi.mock('@vueuse/core', () => ({ useWindowScroll: () => ({ y: ref(0) }) }))

vi.stubGlobal('usePageMeta', () => {})
vi.stubGlobal('useJsonld', () => {})
vi.stubGlobal('computed', computed)
vi.stubGlobal('watchEffect', watchEffect)
vi.stubGlobal('createError', (options: { statusMessage: string }) => new Error(options.statusMessage))

// What the CMS sends for a sheet nobody has described
const empty = {
  slug: 's-101',
  title: { rendered: 's-101' },
  content: { rendered: '' },
  excerpt: { rendered: '' },
  custom_fields: { project_category: 'Industrial', project_location: '', project_year: '' },
}

async function render(project: Record<string, any>) {
  api.body = [project]
  api.down = false
  return mountPage()
}

async function mountPage() {
  const wrapper = mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(ProjectPage) }) }), {
    global: {
      components: { PageBanner },
      stubs: {
        NuxtLink: { template: '<a><slot /></a>' },
        AppSection: { template: '<section><slot /></section>' },
        BannerDrawing: { template: '<div />' },
        AppBreadcrumbs: true,
        LazyProjectGallery: true,
        LazyPdfViewer: true,
        LazySocialShare: true,
        ProjectDetailSkeleton: true,
        CtaBlock: true,
        Icon: true,
      },
    },
  })
  await flushPromises()
  return wrapper
}

const headings = (wrapper: Awaited<ReturnType<typeof render>>) =>
  wrapper.findAll('h2, h3').map(node => node.text())

describe('project page with empty CMS fields', () => {
  it('has no drawing in its banner, only the sheet grid', async () => {
    const wrapper = await render(empty)
    expect(wrapper.find('[data-testid="banner-drawing"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="banner-grid"]').exists()).toBe(true)
  })

  it('has no subtitle', async () => {
    const wrapper = await render(empty)
    expect(wrapper.find('.banner-animate-subheadline').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('by VP Associates')
  })

  it('claims no services', async () => {
    const wrapper = await render(empty)
    expect(headings(wrapper)).not.toContain('Services Provided')
    expect(wrapper.text()).not.toContain('Code Compliance')
  })

  it.each(['', '<p>&nbsp;</p>\n'])('has no overview heading for content %j', async (rendered) => {
    const wrapper = await render({ ...empty, content: { rendered } })
    expect(headings(wrapper)).not.toContain('Project Overview')
  })
})

describe('project page with filled CMS fields', () => {
  it('shows the excerpt, overview and services it was given', async () => {
    const wrapper = await render({
      ...empty,
      content: { rendered: '<p>Overview from the CMS</p>' },
      excerpt: { rendered: '<p>Excerpt from the CMS</p>' },
      custom_fields: { services_provided: ['Service from the CMS'] },
    })
    expect(wrapper.find('.banner-animate-subheadline').text()).toBe('Excerpt from the CMS')
    expect(headings(wrapper)).toEqual(expect.arrayContaining(['Project Overview', 'Services Provided']))
    expect(wrapper.text()).toContain('Overview from the CMS')
    expect(wrapper.text()).toContain('Service from the CMS')
  })

  it('keeps an overview that is only a picture', async () => {
    const wrapper = await render({ ...empty, content: { rendered: '<figure><img src="/a.png"></figure>' } })
    expect(headings(wrapper)).toContain('Project Overview')
  })
})

describe('project page reads in the browser', () => {
  it('says it could not load, and loads on retry', async () => {
    api.down = true
    const wrapper = await mountPage()
    expect(wrapper.text()).toContain('This page could not load')
    expect(wrapper.text()).not.toContain('Project Not Found')

    api.down = false
    api.body = [empty]
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).not.toContain('This page could not load')
    expect(wrapper.text()).toContain('Project Details')
  })

  it.each(['<br />Notice[]', [{ ...empty, slug: 'another-job' }]])('treats %j as a failed read', async (body) => {
    api.down = false
    api.body = body
    const wrapper = await mountPage()
    expect(wrapper.text()).toContain('This page could not load')
    expect(wrapper.text()).not.toContain('Project Not Found')
  })

  it.each(['s-101.', '(s-101)', 's-101, '])('opens the project for a link pasted as %j', async (slug) => {
    api.slug = slug
    try {
      const wrapper = await render(empty)
      expect(wrapper.text()).toContain('Project Details')
      expect(wrapper.text()).not.toContain('This page could not load')
    }
    finally {
      api.slug = 's-101'
    }
  })

  it('says not found only when the CMS answers with no project', async () => {
    api.down = false
    api.body = []
    const wrapper = await mountPage()
    expect(wrapper.text()).toContain('Project Not Found')
    expect(wrapper.text()).not.toContain('This page could not load')
  })
})

describe('project page during prerender', () => {
  async function prerender(body: unknown) {
    api.down = false
    api.body = body
    const thrown: unknown[] = []
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    ;(globalThis as any).__prerender = true
    try {
      mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(ProjectPage) }) }), {
        global: { config: { errorHandler: e => thrown.push(e) }, stubs: { ProjectDetailSkeleton: true, Icon: true, NuxtLink: true, PageBanner: true, AppSection: true, CtaBlock: true } },
      })
      await flushPromises()
    }
    finally {
      delete (globalThis as any).__prerender
      vi.mocked(console.warn).mockRestore()
    }
    return thrown.map(e => (e as Error).message)
  }

  it.each([
    ['an empty list', []],
    ['a string body', '<br />Notice[{"slug":"s-101"}]'],
    ['another project', [{ ...empty, slug: 'another-job' }]],
  ])('stops the build on %s', async (_name, body) => {
    expect(await prerender(body)).toContain('Could not read project "s-101"')
  })

  it('stops the build on a slug that only nearly matches', async () => {
    api.slug = 's-101.'
    try {
      expect(await prerender([empty])).toContain('Could not read project "s-101."')
    }
    finally {
      api.slug = 's-101'
    }
  })

  it('builds the page for the requested project', async () => {
    expect(await prerender([empty])).toEqual([])
  })
})
