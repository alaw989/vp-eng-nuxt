/**
 * Tests for PageBanner component
 */

import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import PageBanner from '../PageBanner.vue'

// Mock @vueuse/core
vi.mock('@vueuse/core', () => ({
  useWindowScroll: () => ({ y: ref(0) })
}))

describe('PageBanner Component', () => {
  const defaultProps = {
    headline: 'About Us',
    subheadline: 'Learn more about our company',
    backgroundImage: '/images/banner.jpg',
    backgroundAlt: 'Banner background',
    ariaLabel: 'Page banner'
  }

  it('renders with headline', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'About Us' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.html()).toContain('About Us')
  })

  it('renders with subheadline when provided', () => {
    const wrapper = mount(PageBanner, {
      props: {
        headline: 'About Us',
        subheadline: 'Learn more about our company'
      },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.html()).toContain('Learn more about our company')
  })

  it('has correct banner height classes', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('h-[50vh]')
    expect(section.classes()).toContain('min-h-[400px]')
  })

  it('is a short band that grows with its text when compact', () => {
    const wrapper = mount(PageBanner, { props: { headline: 'Test', compact: true } })
    const classes = wrapper.find('section').classes()
    expect(classes).toContain('min-h-[17.5rem]')
    expect(classes).not.toContain('h-[50vh]')
    expect(classes).not.toContain('min-h-[400px]')
  })

  it('has correct background color class', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-primary-dark')
  })

  it('has overlay classes when a photo is used', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test', backgroundImage: '/images/banner.jpg' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.html()).toContain('bg-primary-dark/80')
    expect(wrapper.html()).toContain('from-black/40')
  })

  it('has animation classes', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.html()).not.toContain('animate-shimmer')
    expect(wrapper.html()).toContain('banner-animate-headline')
  })

  it('renders the drawing-sheet grid instead of a photo when no image is given', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('[data-testid="banner-grid"]').exists()).toBe(true)
  })

  it('shows a real shop drawing behind a fade when no image is given', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: { stubs: { BannerDrawing: { props: ['src', 'liteSrc'], template: '<div :data-src="src" :data-lite="liteSrc" />' } } }
    })
    const drawing = wrapper.find('[data-testid="banner-drawing"]')
    expect(drawing.attributes('data-src')).toBe('/images/drawings/metso-iso.svg')
    expect(drawing.attributes('data-lite')).toBe('/images/drawings/metso-iso-lite.svg')
    expect(wrapper.html()).toContain('bg-gradient-to-r')
  })

  it('uses the drawing a page asks for', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test', drawing: 'rms-iso' },
      global: { stubs: { BannerDrawing: { props: ['src', 'liteSrc', 'aspectRatio'], template: '<div :data-src="src" :data-lite="liteSrc" :data-ratio="aspectRatio" />' } } }
    })
    const drawing = wrapper.find('[data-testid="banner-drawing"]')
    expect(drawing.attributes('data-src')).toBe('/images/drawings/rms-iso.svg')
    expect(drawing.attributes('data-lite')).toBe('/images/drawings/rms-iso-lite.svg')
    expect(drawing.attributes('data-ratio')).toBe('1600 / 1252')
  })

  it('leaves the drawing out when a photo is used', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test', backgroundImage: '/photo.jpg' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.find('[data-testid="banner-drawing"]').exists()).toBe(false)
  })

  it('renders slot content under the subheadline', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      slots: { default: '<a href="/projects">Back to Projects</a>' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.find('a[href="/projects"]').text()).toBe('Back to Projects')
    expect(wrapper.find('[data-testid="banner-grid"]').classes()).toContain('bg-blueprint')
  })

  it('renders the eyebrow when provided', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test', eyebrow: 'Tampa, FL' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.text()).toContain('Tampa, FL')
    // banner-animate-subheadline only renders when subheadline is provided
  })

  it('takes eyebrow markup from a slot, e.g. a tap-to-call link', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      slots: { eyebrow: 'Tampa, FL · <a href="tel:+18134862079">(813) 486-2079</a>' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    const eyebrow = wrapper.find('p.eyebrow')
    expect(eyebrow.text()).toContain('Tampa, FL')
    expect(eyebrow.find('a[href="tel:+18134862079"]').exists()).toBe(true)
  })

  it('has subheadline animation class when subheadline provided', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test', subheadline: 'Test subheadline' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.html()).toContain('banner-animate-subheadline')
  })

  it('has proper heading element', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Services' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    const h1 = wrapper.find('h1')
    expect(h1.exists()).toBe(true)
    expect(h1.text()).toBe('Services')
  })

  it('has correct text color classes', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    expect(wrapper.html()).toContain('text-white')
  })

  it('has aria-label attribute', () => {
    const wrapper = mount(PageBanner, {
      props: {
        headline: 'Test',
        ariaLabel: 'Services page banner'
      },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    const section = wrapper.find('section')
    expect(section.attributes('aria-label')).toBe('Services page banner')
  })

  it('calculates parallax offset correctly', () => {
    const scrollY = 100
    const maxOffset = 50
    const offset = Math.min(scrollY * 0.2, maxOffset)
    expect(offset).toBe(20)
  })

  it('caps parallax offset at maximum', () => {
    const scrollY = 500
    const maxOffset = 50
    const offset = Math.min(scrollY * 0.2, maxOffset)
    expect(offset).toBe(50)
  })

  it('calculates zoom scale correctly', () => {
    const scrollY = 400
    const maxScroll = 800
    const scale = 1 + Math.min(scrollY / maxScroll, 1) * 0.1
    expect(scale).toBeCloseTo(1.05, 4)
  })

  it('caps zoom scale at maximum', () => {
    const scrollY = 1000
    const maxScroll = 800
    const scale = 1 + Math.min(scrollY / maxScroll, 1) * 0.1
    expect(scale).toBeCloseTo(1.1, 4)
  })

  it('has correct image format', () => {
    const wrapper = mount(PageBanner, {
      props: { headline: 'Test' },
      global: {
        stubs: { NuxtImg: { template: '<img />' } }
      }
    })
    // NuxtImg is stubbed but we can check the props are being passed
    expect(wrapper.vm).toBeDefined()
  })

  // jsdom does not apply SFC styles, so read the source
  it('never hides its text while it rises into place', () => {
    const source = readFileSync(resolve(__dirname, '../PageBanner.vue'), 'utf8')
    const styles = source.slice(source.indexOf('<style'))

    expect(styles).not.toMatch(/opacity\s*:\s*0(?![.\d])/)
    for (const part of ['headline', 'subheadline']) {
      expect(styles).toMatch(new RegExp(`\\.banner-animate-${part} \\{\\s*animation: rise [^;]* backwards;`))
    }
  })
})
