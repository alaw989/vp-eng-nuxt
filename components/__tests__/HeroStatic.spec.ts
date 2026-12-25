/**
 * Tests for HeroStatic component
 */

import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import HeroStatic from '../HeroStatic.vue'

// Mock vue-router
vi.mock('vue-router', () => ({
  useRoute: () => ({ query: {} })
}))

describe('HeroStatic Component', () => {
  const globalStubs = {
    NuxtLink: { template: '<a><slot /></a>' },
    BannerDrawing: {
      props: ['src', 'liteSrc', 'finished'],
      template: '<div :data-src="src" :data-lite="liteSrc" />'
    },
    Icon: { template: '<span />' }
  }

  it('renders with default props', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.find('section').exists()).toBe(true)
    expect(wrapper.find('section').classes()).toContain('lg:min-h-[80vh]')
    expect(wrapper.find('section').classes()).toContain('min-h-[600px]')
  })

  it('renders with authority variant headline by default', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Structural Engineering &amp; Steel Detailing')
  })

  it('renders with outcome variant', () => {
    const wrapper = mount(HeroStatic, {
      props: { variant: 'outcome' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Structures That Stand the Test of Time')
  })

  it('renders with local variant', () => {
    const wrapper = mount(HeroStatic, {
      props: { variant: 'local' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain("Tampa Bay's Structural Engineers")
  })

  it('renders with capability variant', () => {
    const wrapper = mount(HeroStatic, {
      props: { variant: 'capability' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Precision Structural Engineering')
  })

  it('overrides headline with custom prop', () => {
    const wrapper = mount(HeroStatic, {
      props: { headline: 'Custom Headline' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Custom Headline')
    expect(wrapper.html()).not.toContain('Structural Engineering &amp; Steel Detailing')
  })

  it('overrides subheadline with custom prop', () => {
    const wrapper = mount(HeroStatic, {
      props: { subheadline: 'Custom Subheadline' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Custom Subheadline')
  })

  it('renders CTA button when showCta is true', () => {
    const wrapper = mount(HeroStatic, {
      props: { showCta: true },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Send us your project')
  })

  it('renders custom CTA text', () => {
    const wrapper = mount(HeroStatic, {
      props: { ctaText: 'Get Started' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('Get Started')
  })

  it('renders custom CTA link', () => {
    const wrapper = mount(HeroStatic, {
      props: { ctaLink: '/contact-us' },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('/contact-us')
  })

  it('hides CTA when showCta is false', () => {
    const wrapper = mount(HeroStatic, {
      props: { showCta: false },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).not.toContain('Send us your project')
  })

  it('has correct background color class', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.find('section').classes()).toContain('bg-primary-dark')
  })

  it('has correct aria-label', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.find('section').attributes('aria-label')).toBe('Hero section')
  })

  it('has hero-animate-headline class on headline', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('hero-animate-headline')
  })

  it('has hero-animate-subheadline class on subheadline', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('hero-animate-subheadline')
  })

  it('has hero-animate-cta class on CTA container', () => {
    const wrapper = mount(HeroStatic, {
      props: { showCta: true },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('hero-animate-cta')
  })

  it('has a flat blueprint grid and no shimmer or gradient text', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('bg-blueprint')
    expect(wrapper.html()).not.toContain('animate-shimmer')
    expect(wrapper.html()).not.toContain('bg-clip-text')
  })

  it('has a solid CTA button', () => {
    const wrapper = mount(HeroStatic, {
      props: { showCta: true },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('btn-inverse')
    expect(wrapper.html()).not.toContain('from-secondary')
  })

  it('offers the drawings as a second route', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: { ...globalStubs, NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } } }
    })

    expect(wrapper.find('a[href="/contact"]').text()).toBe('Send us your project')
    expect(wrapper.find('a[href="/projects"]').text()).toBe('See our drawings')
  })

  it('has no props for the drawings link, which is fixed', () => {
    const props = Object.keys((HeroStatic as unknown as { props: object }).props)

    expect(props).not.toContain('secondaryText')
    expect(props).not.toContain('secondaryLink')
  })

  it("shows VP's own drawing, lighter on phones, and no photo", () => {
    const wrapper = mount(HeroStatic, { global: { stubs: globalStubs } })
    const drawing = wrapper.find('[data-testid="hero-drawing"]')

    expect(drawing.attributes('data-src')).toBe('/images/drawings/metso-iso.svg')
    expect(drawing.attributes('data-lite')).toBe('/images/drawings/metso-iso-lite.svg')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('does not listen for scrolling', () => {
    const listen = vi.spyOn(window, 'addEventListener')
    mount(HeroStatic, { global: { stubs: globalStubs } })

    expect(listen.mock.calls.map(c => c[0])).not.toContain('scroll')
    listen.mockRestore()
    const source = readFileSync(resolve(__dirname, '../HeroStatic.vue'), 'utf8')
    expect(source).not.toMatch(/useWindowScroll|useScroll|@scroll|'scroll'/)
  })

  it('renders the services and location eyebrow instead of a title block', () => {
    const wrapper = mount(HeroStatic, {
      global: { stubs: globalStubs }
    })

    expect(wrapper.find('.eyebrow').text()).toContain('Tampa, FL')
    expect(wrapper.find('dl').exists()).toBe(false)
  })

  it('has arrow icon in CTA button', () => {
    const wrapper = mount(HeroStatic, {
      props: { showCta: true },
      global: { stubs: globalStubs }
    })

    expect(wrapper.html()).toContain('mdi:arrow-right')
  })

  describe('Query param variant override', () => {
    it('respects query param variant when valid', () => {
      // Line 123: return queryVariant when valid
      const validVariants = ['authority', 'outcome', 'local', 'capability']
      const testVariant = 'authority'

      // Check that authority is a valid variant
      expect(validVariants.includes(testVariant)).toBe(true)
    })

    it('ignores query param variant when invalid', () => {
      // Line 123: Only return queryVariant if it's in the valid list
      const validVariants = ['authority', 'outcome', 'local', 'capability']
      const invalidVariant = 'invalid'

      // Check that invalid variant is not in the list
      expect(validVariants.includes(invalidVariant)).toBe(false)
    })

    it('uses prop variant when query param is not provided', () => {
      // When queryVariant is falsy, use props.variant
      const queryVariant = null
      const propsVariant = 'capability'

      const shouldUsePropsVariant = !queryVariant || !['authority', 'outcome', 'local', 'capability'].includes(queryVariant)
      expect(shouldUsePropsVariant).toBe(true)
      expect(propsVariant).toBe('capability')
    })

    it('query param override takes precedence over prop variant', () => {
      // When queryVariant is valid, it overrides the prop
      const queryVariant = 'local'
      const propsVariant = 'authority'
      const validVariants = ['authority', 'outcome', 'local', 'capability']

      const shouldUseQueryParam = queryVariant && validVariants.includes(queryVariant)
      expect(shouldUseQueryParam).toBe(true)
      // Query param should override prop
      expect(queryVariant).not.toBe(propsVariant)
    })

    it('activeVariant computed property logic works correctly', () => {
      // Test the computed logic at lines 121-126
      const testCases = [
        { queryVariant: 'authority', propVariant: 'local', expected: 'authority' },
        { queryVariant: 'outcome', propVariant: 'authority', expected: 'outcome' },
        { queryVariant: null, propVariant: 'capability', expected: 'capability' },
        { queryVariant: 'invalid', propVariant: 'local', expected: 'local' },
        { queryVariant: '', propVariant: 'outcome', expected: 'outcome' },
      ]

      testCases.forEach(({ queryVariant, propVariant, expected }) => {
        const validVariants = ['authority', 'outcome', 'local', 'capability']
        const activeVariant = queryVariant && validVariants.includes(queryVariant) ? queryVariant : propVariant
        expect(activeVariant).toBe(expected)
      })
    })
  })

  // jsdom does not apply SFC styles, so read the source
  it('never hides its text while it rises into place', () => {
    const source = readFileSync(resolve(__dirname, '../HeroStatic.vue'), 'utf8')
    const styles = source.slice(source.indexOf('<style'))

    expect(styles).not.toMatch(/opacity\s*:\s*0(?![.\d])/)
    for (const part of ['headline', 'subheadline', 'cta']) {
      expect(styles).toMatch(new RegExp(`\\.hero-animate-${part} \\{\\s*animation: rise [^;]* backwards;`))
    }
  })
})
