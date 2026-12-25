/**
 * Tests for useScrollReveal composable
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
// Mocked in tests/setup.ts: reports the target as intersecting on the next microtask
import { useIntersectionObserver } from '@vueuse/core'
import { useScrollReveal } from '../useScrollReveal'

const observer = vi.mocked(useIntersectionObserver)

describe('useScrollReveal Composable', () => {
  // Braces: a function returned from beforeEach would run as a teardown
  beforeEach(() => { observer.mockClear() })

  it('returns only the target and visibility refs', () => {
    expect(Object.keys(useScrollReveal())).toEqual(['target', 'isVisible'])
  })

  it('watches the target at a threshold of 0.15 by default', () => {
    const { target } = useScrollReveal()

    expect(observer).toHaveBeenCalledWith(target, expect.any(Function), { threshold: 0.15 })
  })

  it('accepts a custom threshold', () => {
    useScrollReveal({ threshold: 0.3 })

    expect(observer.mock.calls[0]?.[2]).toEqual({ threshold: 0.3 })
  })

  it('becomes visible when the target arrives, then stops observing', async () => {
    const { isVisible } = useScrollReveal()
    expect(isVisible.value).toBe(false)

    await Promise.resolve()

    expect(isVisible.value).toBe(true)
    expect(observer.mock.results[0]?.value.stop).toHaveBeenCalledOnce()
  })
})
