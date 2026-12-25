/**
 * Composable for scroll-triggered reveal animations
 * Uses IntersectionObserver to detect when elements enter viewport
 */
export function useScrollReveal({ threshold = 0.15 }: { threshold?: number } = {}) {
  const target = ref<HTMLElement>()
  const isVisible = ref(false)

  const { stop } = useIntersectionObserver(
    target,
    ([entry]) => {
      if (entry?.isIntersecting) {
        isVisible.value = true
        // Reveal once, then stop observing
        stop()
      }
    },
    { threshold }
  )

  return { target, isVisible }
}
