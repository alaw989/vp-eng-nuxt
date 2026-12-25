<template>
  <section ref="target" class="relative overflow-hidden bg-primary text-white">
    <div class="absolute inset-0 bg-blueprint bg-grid" aria-hidden="true" />

    <!-- Tall version (Home): one of VP's own shop drawings (RMS ISO, the braced frames), drawn in on
         scroll unless drawingFinished. From xl it is larger than the band: it starts just right of the
         text and the band crops what runs off the bottom and right, keeping the
         girder and bracing in view. -->
    <div v-if="!compact" class="container absolute inset-0 hidden lg:block pointer-events-none">
      <figure class="absolute inset-y-0 left-[calc(50%-2.5rem)] xl:left-[56%] right-0 xl:right-auto" aria-hidden="true">
        <BannerDrawing
          src="/images/drawings/rms-iso.svg"
          aspect-ratio="1600 / 1252"
          lazy
          :play="isVisible"
          :finished="drawingFinished"
          class="absolute top-1/2 -translate-y-1/2 right-0 h-[82%] max-w-full xl:max-w-none xl:right-auto xl:left-0 xl:translate-y-0 xl:top-[2%] xl:h-[100%] opacity-90"
        />
      </figure>
    </div>

    <!-- Compact version: one row from lg, text left and actions right -->
    <div
      class="container relative z-10"
      :class="compact
        ? 'py-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12'
        : 'py-20 md:py-28 xl:min-h-[41.375rem] grid lg:grid-cols-2 gap-12 items-center'"
    >
      <!-- On Home the two groups share the left column; compact splits them -->
      <div :class="compact ? 'contents' : ''">
        <div>
          <p class="eyebrow text-white/80" :class="compact ? 'mb-2' : 'mb-4'">
            Next step
          </p>
          <h2 class="font-display font-bold" :class="compact ? 'text-2xl md:text-3xl' : 'text-4xl md:text-6xl mb-6'">
            {{ headline }}
          </h2>
          <p v-if="subheadline" class="text-white/90 max-w-xl" :class="compact ? 'mt-2' : 'text-lg md:text-xl mb-10'">
            {{ subheadline }}
          </p>
        </div>

        <div :class="compact ? 'shrink-0' : ''">
          <div class="flex" :class="compact ? 'flex-wrap gap-3' : 'flex-col sm:flex-row gap-4'">
            <NuxtLink
              :to="primaryTo"
              class="group"
              :class="[buttonClass, 'bg-white text-primary hover:bg-neutral-100']"
            >
              {{ primaryLabel }}
              <Icon name="mdi:arrow-right" class="w-5 h-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
            </NuxtLink>
            <NuxtLink
              v-if="secondaryLabel && secondaryTo"
              :to="secondaryTo"
              :class="[buttonClass, 'border-2 border-white/70 text-white hover:bg-white/10']"
            >
              {{ secondaryLabel }}
            </NuxtLink>
            <a
              v-else
              :href="`tel:${phoneHref}`"
              :class="[buttonClass, 'border-2 border-white/70 text-white hover:bg-white/10']"
            >
              <Icon name="mdi:phone" class="w-5 h-5" aria-hidden="true" />
              {{ phone }}
            </a>
          </div>

          <p class="text-white/80" :class="compact ? 'mt-3 text-sm' : 'mt-6'">
            Or email
            <a :href="`mailto:${email}`" class="text-white underline underline-offset-4 decoration-white/50 hover:decoration-white">{{ email }}</a>
          </p>
        </div>
      </div>

    </div>
  </section>
</template>

<script setup lang="ts">
import { useScrollReveal } from '~/composables/useScrollReveal'
import { PHONE as phone, PHONE_HREF as phoneHref } from '~/utils/contact'

const props = withDefaults(defineProps<{
  headline: string
  subheadline?: string
  primaryLabel?: string
  primaryTo?: string
  secondaryLabel?: string
  secondaryTo?: string
  /** Show the drawing complete, for pages that already have their one effect */
  drawingFinished?: boolean
  /** One-row band with no drawing, for inner pages */
  compact?: boolean
}>(), {
  subheadline: '',
  primaryLabel: 'Send us your project',
  primaryTo: '/contact',
  secondaryLabel: '',
  secondaryTo: '',
  drawingFinished: false,
  compact: false
})

const email = 'info@vp-associates.com'

const buttonClass = computed(() => [
  'inline-flex items-center justify-center gap-2 rounded-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2',
  // Compact buttons share one row on a 390px phone
  props.compact ? 'px-4 py-3 whitespace-nowrap' : 'px-8 py-4'
])

const { target, isVisible } = useScrollReveal({ threshold: 0.25 })
</script>
