<template>
  <section
    class="relative flex min-h-[600px] lg:min-h-[80vh] items-center overflow-hidden bg-primary-dark text-white"
    aria-label="Hero section"
  >
    <div class="absolute inset-0 bg-blueprint bg-grid" aria-hidden="true" />

    <div class="container relative z-10 grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2">
      <div class="max-w-3xl border-l-2 border-secondary-light pl-6">
        <p class="hero-animate-headline eyebrow mb-4 text-white/80">
          Design · Steel Detailing · Inspection · Tampa, FL
        </p>
        <h1 class="hero-animate-headline text-4xl sm:text-5xl md:text-7xl lg:text-6xl xl:text-7xl font-display font-bold mb-6 text-white">
          {{ headline }}
        </h1>
        <p
          v-if="subheadline"
          class="hero-animate-subheadline text-xl md:text-2xl mb-8 text-white/90"
        >
          {{ subheadline }}
        </p>
        <div
          v-if="showCta && ctaText"
          class="hero-animate-cta flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-4"
        >
          <NuxtLink
            :to="ctaLink"
            class="btn-inverse group h-12 px-8"
          >
            {{ ctaText }}
            <Icon name="mdi:arrow-right" class="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink
            v-if="secondaryText"
            :to="secondaryLink"
            class="btn h-12 px-8 border-white/70 text-white hover:bg-white/10 focus-visible:outline-white"
          >
            {{ secondaryText }}
          </NuxtLink>
        </div>
      </div>

      <!-- One of VP's own shop drawings (METSO ISO), drawn in once. Decorative,
           so the text never waits for it; its shape is reserved before it arrives. -->
      <BannerDrawing
        data-testid="hero-drawing"
        src="/images/drawings/metso-iso.svg"
        lite-src="/images/drawings/metso-iso-lite.svg"
        aspect-ratio="1600 / 1154"
        class="w-full max-w-xl justify-self-center lg:max-w-none opacity-90"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

interface HeroProps {
  variant?: 'authority' | 'outcome' | 'local' | 'capability'
  headline?: string  // Override variant headline
  subheadline?: string  // Override variant subheadline
  ctaText?: string
  ctaLink?: string
  secondaryText?: string
  secondaryLink?: string
  showCta?: boolean
}

const defaultCopy = {
  authority: {
    headline: "Structural Engineering & Steel Detailing",
    subheadline: "Tampa engineers and detailers with over 30 years of combined experience"
  },
  outcome: {
    headline: "Structures That Stand the Test of Time",
    subheadline: "Precision structural engineering for Tampa Bay and beyond"
  },
  local: {
    headline: "Tampa Bay's Structural Engineers",
    subheadline: "Comprehensive structural design, inspection, and detailing"
  },
  capability: {
    headline: "Precision Structural Engineering",
    subheadline: "Licensed Florida engineers, signed and sealed calculations"
  }
}

const props = withDefaults(defineProps<HeroProps>(), {
  variant: 'authority',
  headline: '',
  subheadline: '',
  ctaText: 'Send us your project',
  ctaLink: '/contact',
  secondaryText: 'See our drawings',
  secondaryLink: '/projects',
  showCta: true
})

// Query param override for testing variants without code changes
const route = useRoute()
const queryVariant = route.query.heroVariant as string

// Determine which variant to use (query param > prop variant > default)
const activeVariant = computed(() => {
  if (queryVariant && ['authority', 'outcome', 'local', 'capability'].includes(queryVariant)) {
    return queryVariant as 'authority' | 'outcome' | 'local' | 'capability'
  }
  return props.variant
})

// Use override headline/subheadline if provided, otherwise use variant defaults
const headline = computed(() => props.headline || defaultCopy[activeVariant.value].headline)
const subheadline = computed(() => props.subheadline || defaultCopy[activeVariant.value].subheadline)
</script>

<style scoped>
/* Focus visible styles for keyboard navigation */
a:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}

/* Entrance: text rises but never fades, so it is readable at first paint */
.hero-animate-headline {
  animation: rise 0.7s ease-out 0.2s backwards;
}

.hero-animate-subheadline {
  animation: rise 0.7s ease-out 0.4s backwards;
}

.hero-animate-cta {
  animation: rise 0.7s ease-out 0.6s backwards;
}

@keyframes rise {
  from {
    transform: translateY(30px);
  }
}

/* Respect prefers-reduced-motion for entrance animations */
@media (prefers-reduced-motion: reduce) {
  .hero-animate-headline,
  .hero-animate-subheadline,
  .hero-animate-cta {
    animation: none;
  }
}

/* Respect prefers-reduced-motion for CTA hover effects */
@media (prefers-reduced-motion: reduce) {
  a[class*="group"] {
    transition: background-color 300ms ease, box-shadow 300ms ease;
  }

  a[class*="group"]:hover {
    transform: none !important;
  }

  a[class*="group"] .icon,
  a[class*="group"] svg {
    transition: none !important;
  }
}
</style>
