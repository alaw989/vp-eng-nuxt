/**
 * Tests for PwaReloadPrompt component
 */

import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import PwaReloadPrompt from '../PwaReloadPrompt.vue'

describe('PwaReloadPrompt reduced motion', () => {
  it('slides only for visitors who have not asked for less motion', () => {
    vi.stubGlobal('useNuxtApp', () => ({ $pwa: {} }))
    const wrapper = mount(PwaReloadPrompt, {
      global: { stubs: { transition: { template: '<div class="t"><slot /></div>' } } }
    })
    const transitions = wrapper.findAll('.t')
    expect(transitions).toHaveLength(1)
    for (const t of transitions) {
      for (const attr of ['enter-from-class', 'leave-to-class']) {
        const classes = t.attributes(attr)!.split(' ')
        expect(classes).toContain('motion-safe:translate-y-full')
        expect(classes).not.toContain('translate-y-full')
      }
    }
    vi.unstubAllGlobals()
  })
})

describe('PwaReloadPrompt mounted', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const mountWith = (state: { needRefresh?: boolean, offlineReady?: boolean }) => {
    const $pwa = reactive({ needRefresh: false, updateServiceWorker: vi.fn(), cancelPrompt: vi.fn(), ...state })
    vi.stubGlobal('useNuxtApp', () => ({ $pwa }))
    return { $pwa, wrapper: mount(PwaReloadPrompt) }
  }

  const button = (wrapper: ReturnType<typeof mount>, label: string) =>
    wrapper.findAll('button').find(b => b.text() === label)!

  it('shows nothing when the app becomes ready to work offline', () => {
    const { wrapper } = mountWith({ offlineReady: true })
    expect(wrapper.find('[role]').exists()).toBe(false)
    expect(wrapper.text()).toBe('')
  })

  it('announces the prompt politely', () => {
    const { wrapper } = mountWith({ needRefresh: true })
    expect(wrapper.get('[role="alert"]').attributes('aria-live')).toBe('polite')
  })

  it('shows nothing, without errors, when there is no $pwa', () => {
    vi.stubGlobal('useNuxtApp', () => ({}))
    const wrapper = mount(PwaReloadPrompt)
    expect(wrapper.find('[role]').exists()).toBe(false)
    expect(wrapper.text()).toBe('')
  })

  it('offers the new version once one is waiting', async () => {
    const { $pwa, wrapper } = mountWith({})
    expect(wrapper.text()).toBe('')

    $pwa.needRefresh = true
    await nextTick()

    expect(wrapper.get('[role="alert"]').text()).toContain('Update Available')
    expect(wrapper.text()).toContain('A newer version of this site is ready.')
  })

  it('reloads into the new version', async () => {
    const { $pwa, wrapper } = mountWith({ needRefresh: true })
    await button(wrapper, 'Reload').trigger('click')
    expect($pwa.updateServiceWorker).toHaveBeenCalledWith(true)
  })

  it('reloads the page itself when the new version takes over, as on a first visit', async () => {
    const serviceWorker = new EventTarget()
    const reload = vi.fn()
    vi.stubGlobal('navigator', { serviceWorker })
    vi.stubGlobal('location', { reload })
    const { wrapper } = mountWith({ needRefresh: true })

    serviceWorker.dispatchEvent(new Event('controllerchange'))
    expect(reload).not.toHaveBeenCalled()

    await button(wrapper, 'Reload').trigger('click')
    serviceWorker.dispatchEvent(new Event('controllerchange'))
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('can be put off with Later or Close', async () => {
    const { $pwa, wrapper } = mountWith({ needRefresh: true })
    await button(wrapper, 'Later').trigger('click')
    await wrapper.get('button[aria-label="Close"]').trigger('click')
    expect($pwa.cancelPrompt).toHaveBeenCalledTimes(2)
  })
})
