/**
 * Scroll reveal that never hides server HTML.
 * The page renders in its finished state. After mount, content that sits below
 * the screen is held at its start state with the Web Animations API, then played
 * when it scrolls into view. Without JavaScript, without element.animate, or
 * with reduced motion, nothing is ever hidden or moved.
 */

export interface RevealPart {
  el: Element
  from: Keyframe
  to: Keyframe
  duration: number
  delay?: number
}

export function useReveal(
  getParts: (root: HTMLElement) => RevealPart[],
  options: IntersectionObserverInit = {}
) {
  const target = ref<HTMLElement>()
  let animations: Animation[] = []
  let observer: IntersectionObserver | undefined
  // Read during setup: true on a full page load, false on a client-side navigation
  const { isHydrating } = useNuxtApp()

  const clear = () => {
    animations.forEach(animation => animation.cancel())
    animations = []
  }

  // Hides only what is below the screen. Returns false while it is not there.
  const arm = () => {
    const root = target.value!
    if (root.getBoundingClientRect().top < window.innerHeight) return false

    animations = getParts(root).map(({ el, from, to, duration, delay = 0 }) => {
      // 'backwards' holds the start state while paused and during the delay,
      // and leaves no styles behind once finished
      const animation = el.animate([from, to], { duration, delay, easing: 'ease-out', fill: 'backwards' })
      animation.pause()
      return animation
    })
    if (!animations.length) return true

    observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer?.disconnect()
      animations.forEach(animation => animation.play())
    }, options)
    observer.observe(root)
    // A printout includes content that was never scrolled to
    window.addEventListener('beforeprint', clear)
    return true
  }

  const stopLooking = () => {
    window.removeEventListener('scroll', armOnScroll)
    window.removeEventListener('scrollend', stopLooking)
  }

  const armOnScroll = () => {
    if (arm()) stopLooking()
  }

  onMounted(() => {
    const root = target.value
    if (!root || typeof root.animate !== 'function' || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (arm() || isHydrating || window.scrollY <= 0) return
    // Content on screen is being read, so it is never hidden later
    if (root.getBoundingClientRect().bottom > 0) return
    // A client-side navigation mounts the new page before the router scrolls,
    // so look again during that one scroll and not after it
    window.addEventListener('scroll', armOnScroll, { passive: true })
    window.addEventListener('scrollend', stopLooking)
  })

  onBeforeUnmount(() => {
    stopLooking()
    window.removeEventListener('beforeprint', clear)
    observer?.disconnect()
    clear()
  })

  return { target }
}
