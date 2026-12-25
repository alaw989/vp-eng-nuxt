/**
 * Service banners show VP's own drawings where the photo was another firm's
 * or an unrelated building.
 */
import { describe, it, expect, vi } from 'vitest'
import { defineComponent, h, Suspense, computed, ref, watchEffect } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import PageBanner from '../../components/PageBanner.vue'
import ProjectCard from '../../components/ProjectCard.vue'
import ServicePage from '../services/[slug].vue'

const route = vi.hoisted(() => ({ slug: '' }))
const projects = vi.hoisted(() => ({ list: [] as object[] }))

vi.mock('#app', () => ({
  useFetch: async (url: string) => ({
    data: ref(url.endsWith('/services') ? { title: { rendered: 'A Service' } } : projects.list),
    pending: ref(false),
    error: ref(null),
  }),
  useRoute: () => ({ params: { slug: route.slug } }),
  useRuntimeConfig: () => ({ public: { wpApiUrl: '/wp' } }),
}))

vi.mock('@vueuse/core', () => ({ useWindowScroll: () => ({ y: ref(0) }) }))

vi.stubGlobal('usePageMeta', () => {})
vi.stubGlobal('useJsonld', () => {})
vi.stubGlobal('computed', computed)
vi.stubGlobal('watchEffect', watchEffect)

async function render(slug: string, components: Record<string, object> = {}) {
  route.slug = slug
  const wrapper = mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(ServicePage) }) }), {
    global: {
      components: {
        PageBanner,
        // Nuxt auto-imports these; only the banner is under test
        ...Object.fromEntries(['ServiceDetailSkeleton', 'NuxtLink', 'AppSection', 'AppBreadcrumbs', 'SectionHeading', 'ProcessSteps', 'ProjectCard', 'ServiceCard', 'LazySocialShare', 'CtaBlock', 'Icon']
          .map(name => [name, { render: () => null }])),
        ...components,
      },
      stubs: {
        NuxtImg: { props: ['src'], template: '<img :src="src">' },
        BannerDrawing: { props: ['src'], template: '<div :data-src="src" />' },
      },
    },
  })
  await flushPromises()
  return wrapper
}

describe('service page banner', () => {
  it.each([
    ['cad-3d-modeling', 'metso-iso'],
    ['inspection-services', 'rms-iso'],
    ['concrete-design', 'rms-iso'],
    ['masonry-design', 'metso-iso'],
    ['wood-design', 'rms-iso'],
  ])('%s shows the %s drawing and no photo', async (slug, drawing) => {
    const wrapper = await render(slug)
    expect(wrapper.find('section img').exists()).toBe(false)
    expect(wrapper.find('[data-testid="banner-drawing"]').attributes('data-src'))
      .toBe(`/images/drawings/${drawing}.svg`)
  })
})

describe('service page related projects', () => {
  it.each([[0, ''], ['0', ''], ['', ''], ['2019', '2019']])('year %j reads %j on the card', async (year, shown) => {
    projects.list = [{ slug: 'p', title: { rendered: 'Concrete slab' }, custom_fields: { project_year: year } }]
    const wrapper = await render('concrete-design', {
      AppSection: { template: '<section><slot /></section>' },
      NuxtLink: { template: '<a><slot /></a>' },
      ProjectCard,
    })
    const card = wrapper.findComponent(ProjectCard)
    expect(card.find('h3').text()).toBe('Concrete slab')
    expect(card.find('h3 ~ div').exists()).toBe(shown !== '')
    if (shown) expect(card.find('h3 ~ div').text()).toBe(shown)
    projects.list = []
  })
})
