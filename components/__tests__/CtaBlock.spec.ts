/**
 * Tests for CtaBlock component
 */

import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import CtaBlock from '../CtaBlock.vue'

// A stand-in number, so the tests show the block reads the shared one
vi.mock('~/utils/contact', () => ({ PHONE: 'shared number', PHONE_HREF: 'shared-href' }))

const globalStubs = {
  NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
  Icon: { template: '<span />' }
}

describe('CtaBlock Component', () => {
  it('renders the headline, subheadline and primary link', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Ready to Start Your Project?', subheadline: 'Talk to us' },
      global: { stubs: globalStubs }
    })
    expect(wrapper.find('h2').text()).toBe('Ready to Start Your Project?')
    expect(wrapper.text()).toContain('Talk to us')
    expect(wrapper.find('a[href="/contact"]').text()).toContain('Send us your project')
  })

  it('offers the phone number and email by default', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Test' },
      global: { stubs: globalStubs }
    })
    expect(wrapper.get('a[href="tel:shared-href"]').text()).toBe('shared number')
    expect(wrapper.find('a[href="mailto:info@vp-associates.com"]').exists()).toBe(true)
  })

  it('shows a secondary link instead of the phone button when given one', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Test', secondaryLabel: 'Our Services', secondaryTo: '/services' },
      global: { stubs: globalStubs }
    })
    expect(wrapper.find('a[href="/services"]').text()).toContain('Our Services')
    expect(wrapper.find('a[href="tel:shared-href"]').exists()).toBe(false)
  })

  it('hides the decorative drawing from assistive technology', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Test' },
      global: { stubs: globalStubs }
    })
    expect(wrapper.find('figure').attributes('aria-hidden')).toBe('true')
  })

  it('draws the RMS shop drawing, lazily, when scrolled into view', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Next' },
      global: {
        stubs: {
          ...globalStubs,
          BannerDrawing: { props: { src: String, lazy: Boolean, play: Boolean }, template: '<div data-testid="cta-drawing" :data-src="src" :data-lazy="String(lazy)" :data-play="String(play)" />' }
        }
      }
    })
    const drawing = wrapper.find('[data-testid="cta-drawing"]')
    expect(drawing.attributes('data-src')).toBe('/images/drawings/rms-iso.svg')
    expect(drawing.attributes('data-lazy')).toBe('true')
    expect(['true', 'false']).toContain(drawing.attributes('data-play'))
  })

  it('draws in by default and can show the drawing finished', () => {
    const stubs = { ...globalStubs, BannerDrawing: { props: { finished: Boolean }, template: '<div data-testid="cta-drawing" :data-finished="String(finished)" />' } }
    const finished = (props: Record<string, unknown>) => mount(CtaBlock, { props: { headline: 'Next', ...props }, global: { stubs } })
      .find('[data-testid="cta-drawing"]').attributes('data-finished')

    expect(finished({})).toBe('false')
    expect(finished({ drawingFinished: true })).toBe('true')
  })

  it('drops the drawing and keeps every action and line of text when compact', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Next', subheadline: 'Talk to us', compact: true },
      global: { stubs: globalStubs }
    })
    expect(wrapper.find('figure').exists()).toBe(false)
    expect(wrapper.html()).not.toContain('min-h-')
    expect(wrapper.text()).toContain('Next step')
    expect(wrapper.text()).toContain('Talk to us')
    for (const href of ['/contact', 'tel:shared-href', 'mailto:info@vp-associates.com']) {
      expect(wrapper.find(`a[href="${href}"]`).exists()).toBe(true)
    }
  })

  it('is compact on every inner page and tall only on Home', () => {
    const tags = (page: string) =>
      readFileSync(resolve(__dirname, '../../pages', page), 'utf8').match(/<CtaBlock\b[^>]*>/g) ?? []
    for (const page of ['about.vue', 'careers/index.vue', 'projects/index.vue', 'projects/[slug].vue', 'services/index.vue', 'services/[slug].vue']) {
      expect(tags(page), page).toHaveLength(1)
      expect(tags(page)[0], page).toMatch(/\scompact\s/)
    }
    expect(tags('index.vue')[0]).not.toMatch(/\scompact\s/)
  })

  it('keeps the navy background', () => {
    const wrapper = mount(CtaBlock, {
      props: { headline: 'Test' },
      global: { stubs: globalStubs }
    })
    expect(wrapper.find('section').classes()).toContain('bg-primary')
  })
})
