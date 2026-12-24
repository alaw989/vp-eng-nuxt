/**
 * Tests for AppSection component
 */

import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AppSection from '../AppSection.vue'

describe('AppSection Component', () => {
  it('renders with default props', () => {
    const wrapper = mount(AppSection, {
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.html()).toContain('Content')
  })

  it('has section element with relative class', () => {
    const wrapper = mount(AppSection, {
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('relative')
  })

  it('applies bg-white by default', () => {
    const wrapper = mount(AppSection, {
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-white')
  })

  it('applies neutral background when bgColor is "neutral"', () => {
    const wrapper = mount(AppSection, {
      props: { bgColor: 'neutral' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-neutral-900')
  })

  it('applies primary background with white text', () => {
    const wrapper = mount(AppSection, {
      props: { bgColor: 'primary' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-primary')
    expect(section.classes()).toContain('text-white')
  })

  it('applies primary-dark background with white text', () => {
    const wrapper = mount(AppSection, {
      props: { bgColor: 'primary-dark' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-primary-dark')
  })

  it('maps the legacy secondary background onto the navy band', () => {
    const wrapper = mount(AppSection, {
      props: { bgColor: 'secondary' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-primary')
    expect(section.classes()).toContain('text-white')
  })

  it('maps every legacy light tint onto neutral-50', () => {
    const legacy = ['neutral-100', 'neutral-50-pattern', 'neutral-100-pattern', 'secondary/5', 'secondary/10'] as const
    for (const bgColor of legacy) {
      const wrapper = mount(AppSection, {
        props: { bgColor },
        slots: { default: '<div>Content</div>' }
      })
      const section = wrapper.find('section')
      expect(section.classes()).toContain('bg-neutral-50')
      expect(section.attributes('style')).toBeUndefined()
    }
  })

  it('applies neutral-50 background', () => {
    const wrapper = mount(AppSection, {
      props: { bgColor: 'neutral-50' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('bg-neutral-50')
  })


  it('applies container class by default', () => {
    const wrapper = mount(AppSection, {
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.html()).toContain('container')
  })

  it('applies narrow container when container is "narrow"', () => {
    const wrapper = mount(AppSection, {
      props: { container: 'narrow' },
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.html()).toContain('max-w-5xl')
  })

  it('applies wide container when container is "wide"', () => {
    const wrapper = mount(AppSection, {
      props: { container: 'wide' },
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.html()).toContain('max-w-full')
  })

  it('applies no container when container is false', () => {
    const wrapper = mount(AppSection, {
      props: { container: false },
      slots: { default: '<div>Content</div>' }
    })
    const innerDiv = wrapper.find('.relative.z-10')
    expect(innerDiv.classes()).not.toContain('container')
  })

  it('applies lg padding by default', () => {
    const wrapper = mount(AppSection, {
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('py-16')
  })

  it('applies sm padding when padding is "sm"', () => {
    const wrapper = mount(AppSection, {
      props: { padding: 'sm' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('py-8')
  })

  it('applies md padding when padding is "md"', () => {
    const wrapper = mount(AppSection, {
      props: { padding: 'md' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('py-12')
  })

  it('applies xl padding when padding is "xl"', () => {
    const wrapper = mount(AppSection, {
      props: { padding: 'xl' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('py-24')
  })

  it('applies no padding when padding is "none"', () => {
    const wrapper = mount(AppSection, {
      props: { padding: 'none' },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    // Should not have py- classes
    const hasPyClass = section.classes().some(c => c.startsWith('py-'))
    expect(hasPyClass).toBe(false)
  })

  it('draws no border or shadow for the deprecated border and elevation props', () => {
    const wrapper = mount(AppSection, {
      props: { border: true, elevation: true },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).not.toContain('border-b')
    expect(section.classes().some(c => c.includes('shadow'))).toBe(false)
  })


  it('renders top fade gradient when topFade is true', () => {
    const wrapper = mount(AppSection, {
      props: { topFade: true },
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.html()).toContain('bg-gradient-to-b')
    expect(wrapper.html()).toContain('from-white/80')
  })

  it('renders bottom fade gradient when bottomFade is true', () => {
    const wrapper = mount(AppSection, {
      props: { bottomFade: true },
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.html()).toContain('bg-gradient-to-t')
  })

  it('renders no decorative corner accents or blobs', () => {
    for (const cornerAccent of ['primary', 'secondary'] as const) {
      const wrapper = mount(AppSection, {
        props: { cornerAccent, bgColor: 'secondary/5' },
        slots: { default: '<div>Content</div>' }
      })
      expect(wrapper.html()).not.toContain('bg-gradient-to-bl')
      expect(wrapper.html()).not.toContain('rounded-full')
    }
  })

  it('gives dark sections the blueprint grid', () => {
    const wrapper = mount(AppSection, {
      props: { bgColor: 'neutral' },
      slots: { default: '<div>Content</div>' }
    })
    expect(wrapper.classes()).toContain('bg-blueprint')
  })

  it('has z-10 class on inner container', () => {
    const wrapper = mount(AppSection, {
      slots: { default: '<div>Content</div>' }
    })
    const innerDiv = wrapper.find('.relative.z-10')
    expect(innerDiv.exists()).toBe(true)
  })





  it('sets up scroll reveal when animateOnScroll is true', () => {
    const wrapper = mount(AppSection, {
      props: { animateOnScroll: true },
      slots: { default: '<div>Content</div>' }
    })
    // Section should have scroll-reveal class
    const section = wrapper.find('section')
    expect(section.classes()).toContain('scroll-reveal')
  })

  it('adds stagger-children class when staggerChildren is true', () => {
    const wrapper = mount(AppSection, {
      props: { staggerChildren: true },
      slots: { default: '<div>Content</div>' }
    })
    const section = wrapper.find('section')
    expect(section.classes()).toContain('stagger-children')
  })

  it('holds a section and its stagger items only once they are below the screen', () => {
    const animate = vi.fn(() => ({ pause: vi.fn(), play: vi.fn(), cancel: vi.fn() }))
    HTMLElement.prototype.animate = animate as unknown as typeof HTMLElement.prototype.animate
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ top: window.innerHeight + 100 } as DOMRect)

    const wrapper = mount(AppSection, {
      props: { animateOnScroll: true, staggerChildren: true },
      slots: { default: '<div class="stagger-item">A</div><div class="stagger-item">B</div>' }
    })
    expect(animate.mock.contexts).toEqual([
      wrapper.element,
      ...wrapper.findAll('.stagger-item').map(item => item.element)
    ])

    wrapper.unmount()
    vi.restoreAllMocks()
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate
  })
})
