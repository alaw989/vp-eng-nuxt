<template>
  <section
    ref="bannerRef"
    class="relative overflow-hidden bg-primary-dark"
    :class="compact ? 'flex min-h-[17.5rem] flex-col justify-end' : 'h-[50vh] min-h-[400px]'"
    :aria-label="ariaLabel"
  >
    <!-- Background Image with parallax wrapper -->
    <div
      v-if="backgroundImage"
      class="absolute inset-0 w-full h-full overflow-hidden"
      :style="!prefersReducedMotion ? {
        transform: `translateY(${parallaxOffset}px)`
      } : {}"
    >
      <NuxtImg
        :src="backgroundImage"
        :alt="backgroundAlt"
        class="absolute inset-0 w-full h-full object-cover"
        :style="!prefersReducedMotion ? {
          transform: `scale(${zoomScale})`,
          willChange: 'transform'
        } : {}"
        format="webp"
        loading="eager"
        fetchpriority="high"
        :modifiers="{ quality: 85 }"
        sizes="xs:100vw sm:100vw md:100vw lg:100vw xl:100vw xxl:100vw"
      />
      <!-- Flat navy overlay -->
      <div class="absolute inset-0 bg-primary-dark/80" />
    </div>

    <!-- No photo: one of VP's own shop drawings as white line work,
         faded out toward the headline under the navy bands' grid -->
    <div v-else class="absolute inset-0" aria-hidden="true">
      <BannerDrawing
        v-if="drawing !== 'none'"
        data-testid="banner-drawing"
        :src="`/images/drawings/${drawing}.svg`"
        :lite-src="`/images/drawings/${drawing}-lite.svg`"
        :aspect-ratio="drawings[drawing]"
        class="absolute top-1/2 -translate-y-1/2 opacity-50 sm:opacity-70 h-[80%] -right-[30%] sm:h-[92%] sm:right-0 lg:h-[112%] lg:right-[2%]"
      />
      <div class="absolute inset-0 bg-gradient-to-r from-primary-dark from-15% via-primary-dark/70 via-40% to-primary-dark/0 to-70%" />
      <div data-testid="banner-grid" class="absolute inset-0 bg-blueprint bg-grid" />
    </div>

    <!-- Bottom scrim for legibility -->
    <div class="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />

    <!-- Banner Content -->
    <div class="relative z-10 flex items-end" :class="compact ? 'py-8' : 'h-full pb-12 md:pb-16'">
      <div class="container text-white">
        <div class="max-w-3xl border-l-2 border-secondary-light pl-6">
          <p
            v-if="eyebrow || $slots.eyebrow"
            class="banner-animate-headline eyebrow mb-3 text-white/80"
          >
            <slot name="eyebrow">{{ eyebrow }}</slot>
          </p>
          <h1 class="banner-animate-headline text-4xl md:text-6xl font-display font-bold"
            :class="compact ? 'mb-2 break-words' : 'mb-4'">
            {{ headline }}
          </h1>
          <p
            v-if="subheadline"
            class="banner-animate-subheadline text-lg md:text-xl text-white/90"
          >
            {{ subheadline }}
          </p>
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core'

// viewBox width / height of each drawing in public/images/drawings
const drawings = {
  'metso-iso': '1600 / 1154',
  'rms-iso': '1600 / 1252'
} as const
type BannerDrawingName = keyof typeof drawings

interface PageBannerProps {
  headline: string
  subheadline?: string
  eyebrow?: string
  backgroundImage?: string
  backgroundAlt?: string
  ariaLabel?: string
  /** Shop drawing behind a photo-less banner (see scripts/banner-drawing.py), or 'none' for the grid alone */
  drawing?: BannerDrawingName | 'none'
  /** Short title band (280px, taller only if the text needs it), so content starts on the first screen */
  compact?: boolean
}

const props = withDefaults(defineProps<PageBannerProps>(), {
  backgroundImage: '',
  backgroundAlt: 'Professional structural engineering background',
  ariaLabel: 'Page banner',
  drawing: 'metso-iso',
  compact: false
})

// Parallax motion using VueUse (respect prefers-reduced-motion)
const { y: scrollY } = useWindowScroll()

// Parallax offset - background moves slower than foreground
const parallaxOffset = computed(() => {
  // Only apply parallax when near top of page (first 100vh)
  const maxOffset = 50 // Maximum pixels to translate (smaller for page banners)
  const offset = Math.min(scrollY.value * 0.2, maxOffset)
  return offset
})

// Subtle zoom effect based on scroll position
const zoomScale = computed(() => {
  // Zoom from 1 to 1.1 based on scroll (first 800px)
  const maxScroll = 800
  const scale = 1 + Math.min(scrollY.value / maxScroll, 1) * 0.1
  return scale
})

// Check for reduced motion preference
const prefersReducedMotion = ref(false)

onMounted(() => {
  prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})
</script>

<style scoped>
/* Respect prefers-reduced-motion */
@media (prefers-reduced-motion: reduce) {
  * {
    will-change: auto !important;
  }
}

/* Entrance: text rises but never fades, so it is readable at first paint */
.banner-animate-headline {
  animation: rise 0.7s ease-out 0.2s backwards;
}

.banner-animate-subheadline {
  animation: rise 0.7s ease-out 0.4s backwards;
}

@keyframes rise {
  from {
    transform: translateY(30px);
  }
}

/* Respect prefers-reduced-motion for entrance animations */
@media (prefers-reduced-motion: reduce) {
  .banner-animate-headline,
  .banner-animate-subheadline {
    animation: none;
  }
}
</style>
