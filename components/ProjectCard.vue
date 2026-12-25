<template>
  <NuxtLink
    :to="`/projects/${slug}`"
    :class="[
      'group overflow-hidden rounded-sm transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      darkMode
        ? 'bg-neutral-800 border border-neutral-700 hover:border-neutral-400'
        : 'bg-white border border-neutral-200 hover:border-primary',
      viewMode === 'list' ? 'flex flex-col md:flex-row' : 'block'
    ]"
  >
    <!-- No aria-label: the link's name is its visible text (category, title, place),
         so voice-control users can say what they see (WCAG 2.5.3). The image is
         decorative (alt="") so that name isn't read twice. -->
    <!-- Project Image -->
    <div :class="[
      'overflow-hidden bg-neutral-100',
      viewMode === 'list' ? 'md:w-1/3 md:flex-shrink-0 aspect-video md:aspect-auto' : 'aspect-[4/3]'
    ]">
      <!-- WordPress PDF previews come with card sizes (480/768/1024px) for the
           browser to choose from; other images go through NuxtImg. A whole sheet
           shrunk to a card can't be read, so previews are cropped to half its
           width and height, up and left of centre: clear of the title block
           and the bill of material -->
      <img
        v-if="image && imageSrcset"
        :src="image"
        :srcset="imageSrcset"
        :sizes="viewMode === 'list' ? '(min-width: 768px) 66vw, 200vw' : imageSizes"
        alt=""
        class="w-full h-full object-cover scale-[2] origin-[20%_30%] motion-safe:group-hover:scale-[2.1] transition-transform duration-500 motion-reduce:transition-none"
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        decoding="async"
        width="800"
        height="600"
      />
      <NuxtImg
        v-else-if="image"
        :src="image"
        alt=""
        class="w-full h-full object-cover motion-safe:group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none"
        format="webp"
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        :width="800"
        :height="600"
        :placeholder="!priority"
      />
      <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary-dark/20" aria-hidden="true">
        <Icon name="mdi:building" class="w-16 h-16 text-primary/40" aria-hidden="true" />
      </div>
    </div>

    <!-- Project Content -->
    <div :class="[
      'flex flex-col',
      viewMode === 'list' ? 'p-6 md:w-2/3' : 'p-6'
    ]">
      <div v-if="category && category !== CATCH_ALL" :class="[
        'inline-block px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.2em] rounded-sm mb-3 self-start',
        darkMode
          ? 'text-neutral-200 bg-white/10'
          : 'text-primary bg-primary/10'
      ]">
        {{ category }}
      </div>
      <!-- Navy is unreadable on the dark card, so only the light card's title
           turns navy on hover; the dark card shows hover with its border -->
      <h3 :class="[
        'text-xl font-bold mb-2 transition-colors',
        darkMode ? 'text-white' : 'text-neutral-900 group-hover:text-primary'
      ]">
        {{ title }}
      </h3>
      <p v-if="description" :class="[
        'text-sm mb-4 line-clamp-2',
        darkMode ? 'text-neutral-400' : 'text-neutral-600'
      ]">
        {{ description }}
      </p>

      <!-- Project Meta -->
      <div v-if="location || shownYear" :class="[
        'flex items-center gap-4 text-sm mt-auto',
        darkMode ? 'text-neutral-400' : 'text-neutral-500'
      ]">
        <span v-if="location" class="flex items-center gap-1">
          <Icon name="mdi:map-marker" class="w-4 h-4" aria-hidden="true" />
          {{ location }}
        </span>
        <span v-if="shownYear" class="flex items-center gap-1">
          <Icon name="mdi:calendar" class="w-4 h-4" aria-hidden="true" />
          {{ shownYear }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { CATCH_ALL } from '~/utils/projects'

type ViewMode = 'grid' | 'list'

interface Props {
  title: string
  slug: string
  description?: string
  image?: string
  /** srcset for image, when WordPress has card-sized versions of it */
  imageSrcset?: string
  /** The width the sheet is drawn at (twice the card's, as it is cropped), so the browser picks the right srcset file */
  imageSizes?: string
  category?: string
  location?: string
  year?: number | string
  viewMode?: ViewMode
  priority?: boolean
  darkMode?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  // The /projects grid: one column, two from 640px, three from 1024px, in a
  // container with 16/24/32px padding, 32px gaps and a 1280px cap
  // Twice the card's width, for the crop
  imageSizes: '(min-width: 1280px) 768px, (min-width: 1024px) calc(66.6vw - 86px), (min-width: 640px) calc(100vw - 80px), calc(200vw - 64px)',
  viewMode: 'grid',
  priority: false,
  darkMode: false
})

// WordPress sends an unset year as '' or 0
const shownYear = computed(() => Number(props.year) === 0 ? '' : props.year)
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
