/**
 * Tests for useReveal: content is only ever hidden by script, below the screen
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { useReveal } from '../useReveal'

const animation = { pause: vi.fn(), play: vi.fn(), cancel: vi.fn() }
const animate = vi.fn(() => animation)
const matchMedia = window.matchMedia
let top = 0
let height = 0
let hydrating = false
let reducedMotion = false
let intersect = () => {}
const Observer = window.IntersectionObserver

const Host = defineComponent({
  setup() {
    const { target } = useReveal(el => [
      { el, from: { opacity: 0 }, to: { opacity: 1 }, duration: 800 }
    ])
    return () => h('div', { ref: target }, 'Content')
  }
})

describe('useReveal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.IntersectionObserver = class {
      constructor(callback: IntersectionObserverCallback) {
        intersect = () => callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver
    window.scrollY = 0
    top = window.innerHeight + 100
    height = 300
    hydrating = false
    reducedMotion = false
    vi.stubGlobal('useNuxtApp', () => ({ isHydrating: hydrating }))
    HTMLElement.prototype.animate = animate as unknown as typeof HTMLElement.prototype.animate
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ top, bottom: top + height }) as DOMRect)
    window.matchMedia = vi.fn(() => ({ matches: reducedMotion })) as unknown as typeof window.matchMedia
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    window.matchMedia = matchMedia
    window.IntersectionObserver = Observer
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate
  })

  it('holds content below the screen at its start state, then plays it on view', () => {
    mount(Host)
    expect(animate).toHaveBeenCalledWith(
      [{ opacity: 0 }, { opacity: 1 }],
      expect.objectContaining({ duration: 800, fill: 'backwards' })
    )
    expect(animation.pause).toHaveBeenCalled()
    expect(animation.play).not.toHaveBeenCalled()

    intersect()
    expect(animation.play).toHaveBeenCalled()
  })

  it('leaves content already on screen alone', () => {
    top = window.innerHeight - 1
    mount(Host)
    expect(animate).not.toHaveBeenCalled()
  })

  it('arms once a route change has scrolled the new page up', () => {
    top = -500
    window.scrollY = 900
    mount(Host)
    expect(animate).not.toHaveBeenCalled()

    top = window.innerHeight + 100
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    expect(animate).toHaveBeenCalledTimes(1)
  })

  // Mounts halfway down a page, then takes the content below the screen and back
  const mountThenScrollAway = () => {
    window.scrollY = 900
    mount(Host)
    for (const next of [window.innerHeight + 100, 100]) {
      top = next
      window.dispatchEvent(new Event('scroll'))
    }
  }

  it.each([
    ['fully on screen', 100],
    ['partly scrolled past', -100],
  ])('never hides content that was %s at mount', (_, start) => {
    top = start
    mountThenScrollAway()
    expect(animate).not.toHaveBeenCalled()
  })

  it('never hides content already scrolled past on a full page load', () => {
    hydrating = true
    top = -500
    mountThenScrollAway()
    expect(animate).not.toHaveBeenCalled()
  })

  it('stops looking once the route change has finished scrolling', () => {
    top = -500
    window.scrollY = 900
    mount(Host)
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scrollend'))

    top = window.innerHeight + 100
    window.dispatchEvent(new Event('scroll'))
    expect(animate).not.toHaveBeenCalled()
  })

  it('moves nothing under reduced motion', () => {
    reducedMotion = true
    mount(Host)
    expect(animate).not.toHaveBeenCalled()
  })

  it('leaves content visible where element.animate is missing', () => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate
    expect(() => mount(Host)).not.toThrow()
    expect(animate).not.toHaveBeenCalled()
  })

  it('shows everything before printing', () => {
    mount(Host)
    window.dispatchEvent(new Event('beforeprint'))
    expect(animation.cancel).toHaveBeenCalled()
  })

  it('cancels on unmount', () => {
    mount(Host).unmount()
    expect(animation.cancel).toHaveBeenCalled()
  })
})
