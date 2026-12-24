/**
 * The project page says nothing where the CMS says nothing: no other job's
 * drawing, no default services, no stand-in subtitle, no empty overview.
 */
import { describe, it, expect, vi } from 'vitest'
import { defineComponent, h, Suspense, computed, ref, watchEffect } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import PageBanner from '../../components/PageBanner.vue'
import ProjectPage from '../projects/[slug].vue'

const api = vi.hoisted(() => ({ project: {} as Record<string, any> }))

vi.mock('#app', () => ({
  useFetch: async () => ({ data: ref(api.project), pending: ref(false), error: ref(null) }),
  useRoute: () => ({ params: { slug: 's-101' } }),
  useRuntimeConfig: () => ({ public: { wpApiUrl: '/wp' } }),
}))

vi.mock('@vueuse/core', () => ({ useWindowScroll: () => ({ y: ref(0) }) }))

vi.stubGlobal('usePageMeta', () => {})
vi.stubGlobal('useJsonld', () => {})
vi.stubGlobal('computed', computed)
vi.stubGlobal('watchEffect', watchEffect)

// What the CMS sends for a sheet nobody has described
const empty = {
  title: { rendered: 's-101' },
  content: { rendered: '' },
  excerpt: { rendered: '' },
  custom_fields: { project_category: 'Industrial', project_location: '', project_year: '' },
}

async function render(project: Record<string, any>) {
  api.project = project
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
