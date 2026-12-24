/**
 * Changing page on the projects list jumps, not glides, for visitors who
 * asked for reduced motion.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, Suspense, computed, reactive, ref } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import ProjectsPage from '../projects/index.vue'

vi.mock('#app', () => ({
  useFetch: async () => ({
    data: ref({ data: Array.from({ length: 40 }, (_, i) => ({ slug: `s-${i}`, title: { rendered: `s-${i}` } })) }),
    pending: ref(false),
    error: ref(null),
  }),
  useRoute: () => ({ query: {} }),
}))

vi.mock('~/composables/useFilterTransition', () => ({
  useFilterTransition: () => ({ containerRef: ref(null), animateFilter: () => {} }),
}))

vi.stubGlobal('definePageMeta', () => {})
vi.stubGlobal('usePageMeta', () => {})
vi.stubGlobal('useJsonld', () => {})
vi.stubGlobal('navigateTo', () => {})
vi.stubGlobal('decodeHtmlEntities', (s?: string) => s || '')
vi.stubGlobal('computed', computed)
vi.stubGlobal('reactive', reactive)

const originalMatchMedia = window.matchMedia

afterEach(() => {
  window.matchMedia = originalMatchMedia
  document.body.innerHTML = ''
})

describe('projects pagination scroll', () => {
  it.each([[true, 'instant'], [false, 'smooth']])('with reduced motion %s scrolls %s', async (reduced, behavior) => {
    window.matchMedia = vi.fn((query: string) => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' })) as any
    const wrapper = mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(ProjectsPage) }) }), {
      attachTo: document.body,
      global: {
        stubs: {
          AppSection: { template: '<section><slot /></section>' },
          ClientOnly: { template: '<div><slot /></div>' },
          Icon: true,
          PageBanner: true,
          ProjectCard: true,
          ProjectCardSkeleton: true,
          CtaBlock: true,
        },
      },
    })
    await flushPromises()

    const grid = document.getElementById('projects-grid')!
    const scrollIntoView = vi.fn()
    grid.scrollIntoView = scrollIntoView
    await wrapper.find('[aria-label="Next page"]').trigger('click')
    await flushPromises()

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior, block: 'start' })
    wrapper.unmount()
  })
})
