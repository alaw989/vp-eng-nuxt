/**
 * The home and projects pages say nothing where they have nothing to say:
 * no stand-in card descriptions, no empty testimonials section, and the
 * portfolio count counts sheets as drawings.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, Suspense, computed, reactive, ref } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import HomePage from '../index.vue'
import ProjectsPage from '../projects/index.vue'

const api = vi.hoisted(() => ({ data: {} as Record<string, any[]> }))

vi.mock('#app', () => ({
  useFetch: async (url: string) => ({
    data: ref({ data: api.data[url] || [] }),
    pending: ref(false),
    error: ref(null),
  }),
  useRoute: () => ({ query: {} }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))

vi.mock('~/composables/useFilterTransition', () => ({
  useFilterTransition: () => ({ containerRef: ref(null), animateFilter: (fn: () => void) => fn() }),
}))

vi.stubGlobal('definePageMeta', () => {})
vi.stubGlobal('usePageMeta', () => {})
vi.stubGlobal('useJsonld', () => {})
vi.stubGlobal('decodeHtmlEntities', (s?: string) => s || '')
vi.stubGlobal('computed', computed)
vi.stubGlobal('reactive', reactive)

const sheet = (slug: string) => ({ slug, title: { rendered: slug } })

async function render(page: any) {
  const wrapper = mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(page) }) }), {
    global: {
      stubs: {
        AppSection: { template: '<section><slot /></section>' },
        SectionHeading: { props: ['title'], template: '<h2>{{ title }}</h2>' },
        ProjectCard: { props: ['title', 'description', 'image'], template: '<article :data-image="image">{{ title }}<p v-if="description">{{ description }}</p></article>' },
        ClientOnly: { template: '<div><slot /></div>' },
        LazyTestimonialsSlider: { props: ['testimonials'], template: '<blockquote>{{ testimonials[0].quote }}</blockquote>' },
        HeroStatic: true,
        StatsTitleBlock: true,
        ServiceCard: true,
        CtaBlock: true,
        PageBanner: true,
        ProjectCardSkeleton: true,
      },
    },
  })
  await flushPromises()
  return wrapper
}

afterEach(() => { api.data = {} })

describe('home page', () => {
  it('gives a card with no excerpt no description', async () => {
    api.data['/api/projects'] = [sheet('s-101')]
    const wrapper = await render(HomePage)
    expect(wrapper.find('article').text()).toBe('s-101')
  })

  it('gives a featured card with no excerpt no description', async () => {
    api.data['/api/projects'] = [{ ...sheet('s-102'), custom_fields: { project_featured: '1' } }]
    const wrapper = await render(HomePage)
    expect(wrapper.find('article').text()).toBe('s-102')
  })

  it('has no testimonials section when there are no testimonials', async () => {
    const wrapper = await render(HomePage)
    expect(wrapper.text()).not.toContain('What People Say')
    expect(wrapper.text()).not.toContain('Testimonials coming soon')
  })

  it('shows the testimonials section when there are some', async () => {
    api.data['/api/testimonials'] = [{ custom_fields: { quote: 'A quote from the CMS' } }]
    const wrapper = await render(HomePage)
    expect(wrapper.text()).toContain('What People Say')
    expect(wrapper.find('blockquote').text()).toBe('A quote from the CMS')
  })
})

describe('project images', () => {
  const marine = { slug: 's-103', title: { rendered: 'Marine steel drawing' }, custom_fields: { project_category: 'Commercial' } }

  it.each([['home', HomePage], ['projects', ProjectsPage]])('gives a project without one no stock photo on the %s page', async (_, page) => {
    api.data['/api/projects'] = [marine, { ...marine, slug: 's-104', custom_fields: { project_featured: '0' } }]
    const wrapper = await render(page)
    expect(wrapper.findAll('article').map(a => a.attributes('data-image') || '')).toEqual(['', ''])
  })
})

describe('home page featured row', () => {
  const featured = (slug: string, flag = '1') => ({ ...sheet(slug), custom_fields: { project_featured: flag } })

  it.each([[1, 'md:max-w-md'], [2, 'md:grid-cols-2'], [3, 'md:grid-cols-3']])('lays out %i featured project(s) without an empty column', async (n, columns) => {
    api.data['/api/projects'] = [featured('not-featured', '0'), ...Array.from({ length: n }, (_, i) => featured(`s-${i}`))]
    const wrapper = await render(HomePage)
    expect(wrapper.findAll('article')).toHaveLength(n)
    expect(wrapper.find('article').element.parentElement!.classList).toContain(columns)
  })

  it.each([['marked featured', '1'], ['none marked', '0']])('shows the first three in order when %s', async (_, flag) => {
    api.data['/api/projects'] = ['a', 'b', 'c', 'd'].map(slug => featured(slug, flag))
    const wrapper = await render(HomePage)
    expect(wrapper.findAll('article').map(a => a.text())).toEqual(['a', 'b', 'c'])
  })

  it('leaves no dead animation class or delay on the grid and cards', async () => {
    api.data['/api/projects'] = [featured('a'), featured('b')]
    const wrapper = await render(HomePage)
    for (const card of wrapper.findAll('article')) {
      expect(card.classes()).toContain('stagger-item')
      expect(card.attributes('style')).toBeUndefined()
      expect(card.element.parentElement!.classList).not.toContain('stagger-children')
    }
  })
})

describe('projects page count', () => {
  it.each([[1, '1 drawing'], [2, '2 drawings']])('counts %i sheet(s) as drawings', async (n, label) => {
    api.data['/api/projects'] = Array.from({ length: n }, (_, i) => sheet(`s-${i}`))
    const wrapper = await render(ProjectsPage)
    expect(wrapper.find('[aria-live="polite"]').text()).toBe(label)
  })
})
