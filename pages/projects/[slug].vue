<template>
  <div>
    <!-- Loading state -->
    <ProjectDetailSkeleton v-if="pending" />

    <!-- Failed read: the project may well exist -->
    <div v-else-if="error" class="min-h-screen flex items-center justify-center px-4">
      <div class="text-center">
        <Icon name="mdi:alert-circle" class="w-16 h-16 text-alert mx-auto mb-4" />
        <h1 class="text-2xl font-bold text-neutral-900 mb-2">This page could not load</h1>
        <p class="text-neutral-600 mb-6">Check your connection and try again.</p>
        <div class="flex flex-wrap justify-center gap-3">
          <button type="button" class="btn-primary" @click="refresh()">
            Try again
          </button>
          <NuxtLink
            to="/projects"
            class="inline-flex items-center gap-2 px-6 py-3 font-semibold text-primary hover:underline underline-offset-4"
          >
            <Icon name="mdi:arrow-left" class="w-5 h-5" />
            Back to Projects
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Read fine, and there is no such project -->
    <div v-else-if="!project" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <Icon name="mdi:alert-circle" class="w-16 h-16 text-alert mx-auto mb-4" />
        <h1 class="text-2xl font-bold text-neutral-900 mb-2">Project Not Found</h1>
        <p class="text-neutral-600 mb-6">The project you're looking for doesn't exist or has been removed.</p>
        <NuxtLink
          to="/projects"
          class="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-sm font-semibold hover:bg-primary-dark transition-colors"
        >
          <Icon name="mdi:arrow-left" class="w-5 h-5" />
          Back to Projects
        </NuxtLink>
      </div>
    </div>

    <!-- Project content -->
    <template v-else>
      <!-- Breadcrumbs -->
      <div class="bg-white border-b border-neutral-200">
        <div class="container py-4">
          <AppBreadcrumbs :breadcrumbs="projectBreadcrumbs" />
        </div>
      </div>

      <!-- Page Header -->
      <PageBanner
        compact
        :headline="projectTitle"
        :subheadline="projectExcerpt"
        drawing="none"
        aria-label="Project page banner"
      >
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-sm text-white/80">
          <NuxtLink
            to="/projects"
            class="inline-flex items-center gap-1 py-1 text-white hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <Icon name="mdi:arrow-left" class="w-4 h-4" aria-hidden="true" />
            Back to Projects
          </NuxtLink>
          <span class="px-2 py-0.5 border border-white/60 uppercase tracking-[0.15em] text-xs text-white">
            {{ projectCategory }}
          </span>
          <span v-if="projectLocation" class="flex items-center gap-1">
            <Icon name="mdi:map-marker" class="w-4 h-4" aria-hidden="true" />
            {{ projectLocation }}
          </span>
          <span v-if="projectYear" class="flex items-center gap-1">
            <Icon name="mdi:calendar" class="w-4 h-4" aria-hidden="true" />
            {{ projectYear }}
          </span>
        </div>
      </PageBanner>

      <!-- Project Image Gallery & Documents -->
      <AppSection bg-color="neutral-50" padding="md">
        <div>
          <!-- Tab Navigation (only show if both images and PDFs exist) -->
          <div v-if="projectImages.length > 0 && projectPdfs.length > 0" class="flex justify-center mb-8">
            <div class="inline-flex bg-white rounded-sm border border-neutral-300 divide-x divide-neutral-300">
              <button
                class="h-11 px-6 font-semibold transition-colors duration-200 flex items-center gap-2"
                :class="activeTab === 'images' ? 'bg-primary text-white' : 'text-neutral-700 hover:bg-neutral-50'"
                @click="activeTab = 'images'"
              >
                <Icon name="mdi:image-multiple" class="w-5 h-5" />
                Photos
                <span class="ml-1 px-2 py-0.5 rounded-sm text-xs"
                  :class="activeTab === 'images' ? 'bg-white/20' : 'bg-neutral-200 text-neutral-600'">
                  {{ projectImages.length }}
                </span>
              </button>
              <button
                class="h-11 px-6 font-semibold transition-colors duration-200 flex items-center gap-2"
                :class="activeTab === 'documents' ? 'bg-primary text-white' : 'text-neutral-700 hover:bg-neutral-50'"
                @click="activeTab = 'documents'"
              >
                <Icon name="mdi:file-pdf-box" class="w-5 h-5" />
                Documents
                <span class="ml-1 px-2 py-0.5 rounded-sm text-xs"
                  :class="activeTab === 'documents' ? 'bg-white/20' : 'bg-neutral-200 text-neutral-600'">
                  {{ projectPdfs.length }}
                </span>
              </button>
            </div>
          </div>

          <!-- Images Tab -->
          <div v-show="activeTab === 'images'">
            <LazyProjectGallery
              :images="projectImages"
              :project-name="projectTitle"
            />
          </div>

          <!-- Documents Tab -->
          <div v-show="activeTab === 'documents'">
            <LazyPdfViewer :pdfs="projectPdfs" />
          </div>
        </div>
      </AppSection>

      <!-- Project Details -->
      <AppSection bg-color="white" padding="lg" animate-on-scroll>
        <div class="grid lg:grid-cols-3 gap-12">
          <!-- Main content -->
          <div class="lg:col-span-2 space-y-12">
            <!-- Project Overview Section -->
            <section v-if="hasOverview">
              <h2 class="text-3xl font-display font-bold text-neutral-900 mb-6 border-l-2 border-primary pl-4">
                Project Overview
              </h2>
              <div class="prose prose-lg prose-headings:font-display prose-headings:font-bold prose-h2:text-2xl prose-h3:text-xl prose-p:text-neutral-600 prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-ul:list-disc prose-ol:list-decimal max-w-none" v-html="project.content.rendered"></div>
            </section>

            <!-- Social Share Section -->
            <div :class="{ 'pt-6 border-t border-neutral-200': hasOverview }">
              <LazySocialShare
                :title="projectTitle"
                :description="projectDescription"
              />
            </div>

            <!-- Services Provided Section -->
            <section v-if="servicesProvided.length > 0">
              <h2 class="text-2xl font-display font-bold text-neutral-900 mb-6 border-l-2 border-secondary pl-4">
                Services Provided
              </h2>
              <div class="flex flex-wrap gap-3">
                <span
                  v-for="service in servicesProvided"
                  :key="service"
                  class="px-4 py-2 border border-primary/40 text-primary rounded-sm font-medium"
                >
                  {{ service }}
                </span>
              </div>
            </section>
          </div>

          <!-- Sidebar -->
          <div class="space-y-8">
            <!-- Quick Stats (divs, not asides: a complementary landmark can't sit inside main) -->
            <div class="card bg-neutral-50 p-6">
              <h2 class="font-bold text-neutral-900 mb-6 flex items-center gap-2 text-lg">
                <Icon name="mdi:information" class="w-5 h-5 text-primary" />
                Project Details
              </h2>
              <div class="space-y-4">
                <div v-if="projectStats.year" class="flex justify-between items-center pb-3 border-b border-neutral-200">
                  <span class="text-neutral-600 text-sm">Year Completed</span>
                  <span class="font-semibold text-neutral-900">{{ projectStats.year }}</span>
                </div>
                <div v-if="projectStats.squareFootage" class="flex justify-between items-center pb-3 border-b border-neutral-200">
                  <span class="text-neutral-600 text-sm">Square Footage</span>
                  <span class="font-semibold text-neutral-900">{{ projectStats.squareFootage }}</span>
                </div>
                <div v-if="projectStats.capacity" class="flex justify-between items-center pb-3 border-b border-neutral-200">
                  <span class="text-neutral-600 text-sm">Capacity</span>
                  <span class="font-semibold text-neutral-900">{{ projectStats.capacity }}</span>
                </div>
                <div v-if="projectLocation" class="flex justify-between items-center pb-3 border-b border-neutral-200">
                  <span class="text-neutral-600 text-sm">Location</span>
                  <span class="font-semibold text-neutral-900">{{ projectLocation }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-neutral-600 text-sm">Category</span>
                  <span class="font-semibold text-neutral-900">{{ projectCategory }}</span>
                </div>
              </div>
            </div>

            <!-- CTA -->
            <div class="border-l-2 border-primary bg-neutral-50 p-6">
              <h3 class="font-bold text-neutral-900 mb-2 text-lg">Start Your Project</h3>
              <p class="text-neutral-600 mb-5 text-sm">Need similar structural engineering services? Let's discuss your requirements.</p>
              <NuxtLink
                to="/contact"
                class="btn-primary w-full"
              >
                Send us your project
                <Icon name="mdi:arrow-right" class="w-5 h-5" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </AppSection>

      <!-- Services CTA -->
      <CtaBlock
        compact
        headline="Ready to Start Your Project?"
        secondary-label="Our Services"
        secondary-to="/services"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { decodeHtmlEntities } from '~/utils/html'

const route = useRoute()
const slug = String((route.params as any).slug || '')

// Active tab for gallery/documents (defaults to images, or documents if no images)
const activeTab = ref<'images' | 'documents'>('images')

// Fetch project data directly from WordPress API (static build has no server API routes)
const config = useRuntimeConfig()
const { data: wpProjects, pending, error, refresh } = await useFetch(
  `${config.public.wpApiUrl}/projects`,
  {
    query: { slug, _embed: 'true', per_page: 1 },
    transform: (data: any) => {
      // Anything else (a PHP notice before the JSON arrives as a string) is a failed read
      if (!Array.isArray(data)) throw new Error('Expected a list of projects')
      if (data.length === 0) return null
      // WordPress percent-encodes slugs outside ASCII and ignores case. It also drops
      // punctuation around a slug, so a link pasted with its full stop still opens;
      // a build asks only for exact slugs
      const wanted = import.meta.prerender ? slug : slug.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
      if (decodeURIComponent(String(data[0]?.slug)).toLowerCase() !== wanted.toLowerCase()) {
        throw new Error('Read a different project')
      }
      return data[0]
    },
  }
)

// Every prerendered URL is a real project: anything else must stop the build
if (import.meta.prerender && (error.value || !wpProjects.value)) {
  throw createError({ statusCode: 500, statusMessage: `Could not read project "${slug}"`, fatal: true })
}

const project = computed(() => wpProjects.value)

// Project metadata
// WordPress titles arrive HTML-encoded ("066 &#8211; hanrail")
const projectTitle = computed(() => decodeHtmlEntities(project.value?.title?.rendered) || 'Project')
// Empty location and year stay hidden rather than showing placeholder values
const projectCategory = computed(() => decodeHtmlEntities(project.value?.custom_fields?.project_category) || 'Project')
const projectLocation = computed(() => decodeHtmlEntities(project.value?.custom_fields?.project_location) || '')
const projectYear = computed(() => {
  const year = String(project.value?.custom_fields?.project_year || '').trim()
  return year && year !== '0' ? year : ''
})
const projectExcerpt = computed(() => {
  const excerpt = project.value?.excerpt?.rendered || ''
  return decodeHtmlEntities(excerpt.replace(/<[^>]*>/g, '').trim())
})
// Search and share previews need a description even when the page shows none
const projectDescription = computed(() => projectExcerpt.value || `${projectTitle.value} by VP Associates`)
// Text or embedded media; WordPress can send empty paragraphs
const hasOverview = computed(() => {
  const html = project.value?.content?.rendered || ''
  return /<(img|iframe|video|audio|embed|object|table|svg)\b/i.test(html) ||
    html.replace(/<[^>]*>|&nbsp;/g, '').trim() !== ''
})
const projectStats = computed(() => project.value?.custom_fields || {})
const servicesProvided = computed(() => project.value?.custom_fields?.services_provided || [])
// Project images - fetched from WordPress API
const projectImages = computed(() => {
  const apiImages = project.value?.images
  if (apiImages && Array.isArray(apiImages) && apiImages.length > 0) {
    return apiImages
  }

  // Log warning for missing images and return empty array (gallery will show placeholder)
  if (process.dev) {
    console.warn(`No project images found for slug: ${slug}`)
  }
  return []
})

// Project PDFs - resolved URLs come from WordPress REST API via project_pdfs_resolved field
// (titles are HTML-encoded like the project's own)
const projectPdfs = computed(() => {
  const resolved = (project.value as any)?.project_pdfs_resolved
  if (Array.isArray(resolved) && resolved.length > 0) {
    return resolved.map((pdf: any) => ({ ...pdf, title: decodeHtmlEntities(pdf.title) }))
  }
  return []
})

// Auto-select documents tab if no images but PDFs exist
watchEffect(() => {
  if (projectImages.value.length === 0 && projectPdfs.value.length > 0) {
    activeTab.value = 'documents'
  }
})

// Breadcrumbs for SEO and navigation
const projectBreadcrumbs = computed(() => [
  { title: 'Projects', to: '/projects' },
  { title: projectTitle.value }
])

// SEO Meta Tags
watchEffect(() => {
  if (project.value?.title?.rendered) {
    const title = projectTitle.value
    const description = projectDescription.value
    const canonicalUrl = `https://vp-associates.com/projects/${project.value.slug || slug}`

    usePageMeta({
      title,
      description,
      ogType: 'article',
      canonicalUrl,
    })
  }
})

// Project Schema
useJsonld({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: projectTitle,
  description: projectDescription,
  creator: {
    '@type': 'LocalBusiness',
    name: 'VP Associates',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tampa',
      addressRegion: 'FL',
      addressCountry: 'US',
    },
  },
  locationCreated: projectLocation,
  dateCreated: projectYear,
})
</script>
