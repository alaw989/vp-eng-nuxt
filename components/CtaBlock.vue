<template>
  <section ref="target" class="relative overflow-hidden bg-primary text-white">
    <div class="absolute inset-0 bg-blueprint bg-grid" aria-hidden="true" />

    <!-- One of VP's own shop drawings (RMS ISO, the braced frames), drawn in on
         scroll unless drawingFinished. From xl it is larger than the band: it starts just right of the
         text and the band crops what runs off the bottom and right, keeping the
         girder and bracing in view. -->
    <div class="container absolute inset-0 hidden lg:block pointer-events-none">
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

    <div class="container relative z-10 py-20 md:py-28 xl:min-h-[41.375rem] grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <p class="eyebrow mb-4 text-white/80">
          Next step
        </p>
        <h2 class="text-4xl md:text-6xl font-display font-bold mb-6">
          {{ headline }}
        </h2>
        <p v-if="subheadline" class="text-lg md:text-xl text-white/90 mb-10 max-w-xl">
          {{ subheadline }}
        </p>

        <div class="flex flex-col sm:flex-row gap-4">
          <NuxtLink
            :to="primaryTo"
            class="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-primary rounded-sm font-semibold hover:bg-neutral-100 transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            {{ primaryLabel }}
            <Icon name="mdi:arrow-right" class="w-5 h-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink
            v-if="secondaryLabel && secondaryTo"
            :to="secondaryTo"
            class="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/70 text-white rounded-sm font-semibold hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            {{ secondaryLabel }}
          </NuxtLink>
          <a
            v-else
            :href="`tel:${phoneHref}`"
            class="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/70 text-white rounded-sm font-semibold hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <Icon name="mdi:phone" class="w-5 h-5" aria-hidden="true" />
            {{ phone }}
          </a>
        </div>

        <p class="mt-6 text-white/80">
          Or email
          <a :href="`mailto:${email}`" class="text-white underline underline-offset-4 decoration-white/50 hover:decoration-white">{{ email }}</a>
        </p>
      </div>

    </div>
  </section>
</template>

<script setup lang="ts">
import { useScrollReveal } from '~/composables/useScrollReveal'

withDefaults(defineProps<{
  headline: string
  subheadline?: string
  primaryLabel?: string
  primaryTo?: string
  secondaryLabel?: string
  secondaryTo?: string
  /** Show the drawing complete, for pages that already have their one effect */
  drawingFinished?: boolean
}>(), {
  subheadline: '',
  primaryLabel: 'Contact Us',
  primaryTo: '/contact',
  secondaryLabel: '',
  secondaryTo: '',
  drawingFinished: false
})

const phone = '(813) 486-2079'
const phoneHref = '+18134862079'
const email = 'info@vp-associates.com'


const { target, isVisible } = useScrollReveal({ threshold: 0.25 })
</script>
