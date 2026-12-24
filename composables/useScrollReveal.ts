/**
 * Composable for scroll-triggered reveal animations
 * Uses IntersectionObserver to detect when elements enter viewport
 */

export interface ScrollRevealOptions {
  /** Threshold (0-1) for intersection detection - default 0.15 */
  threshold?: number
  /** Stop observing after first reveal - default true (performance) */
  once?: boolean
  /** Root margin offset for trigger point (e.g., '-50px' triggers before element enters) - default '0px' */
  rootMargin?: string
}

export function useScrollReveal(options: ScrollRevealOptions = {}) {
  const {
    threshold = 0.15,
    once = true,
    rootMargin = '0px'
  } = options

  const target = ref<HTMLElement>()
  const isVisible = ref(false)
  const hasRevealed = ref(false)

  const { stop } = useIntersectionObserver(
    target,
    ([entry]) => {
      if (entry?.isIntersecting) {
        isVisible.value = true
        hasRevealed.value = true

        // Stop observing after first reveal if once is true (performance)
        if (once) {
          stop()
        }
      }
    },
    { threshold, rootMargin }
  )

  return { target, isVisible, hasRevealed }
}
