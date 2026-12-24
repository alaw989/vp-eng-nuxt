/**
 * API Proxy for WordPress Projects
 * GET /api/projects
 * Fetches projects from WordPress REST API; fails rather than inventing any
 * Includes server-side caching for performance
 */
const config = useRuntimeConfig()
const WP_API_URL = config.wpApiUrl

// Cache for projects (15 minutes - projects change more frequently)
const projectsStorage = useStorage('projects')
const CACHE_TTL = 15 * 60 * 1000 // 15 minutes

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const {
    page = 1,
    per_page = 12,
    category = '',
    featured = '',
    _embed = true,
    _nocache
  } = query

  // Build cache key based on query parameters
  const cacheKey = `projects_${page}_${per_page}_${category}_${featured}`

  // Check cache first (unless bypass requested)
  if (!_nocache) {
    const cached = await projectsStorage.getItem<any>(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return {
        success: true,
        data: cached.data,
        _cached: true,
      }
    }
  }

  try {
    let url = `${WP_API_URL}/projects?page=${page}&per_page=${per_page}&_embed=${_embed}`

    if (category) {
      url += `&category=${category}`
    }

    if (featured === 'true') {
      url += '&acf_featured=true'
    }

    const response = await $fetch(url, {
      timeout: 10000,
    })

    // An unreadable or empty list is an error; only a filter may match nothing
    const filtered = Boolean(category) || featured === 'true'
    if (!Array.isArray(response) || (response.length === 0 && !filtered)) {
      throw new Error('WordPress returned no project list')
    }

    // Cache the response
    await projectsStorage.setItem(cacheKey, {
      data: response,
      timestamp: Date.now(),
    })

    return {
      success: true,
      data: response,
    }
  } catch (error: any) {
    console.error('Reading the project list from WordPress failed:', error.message)
    throw createError({ statusCode: 502, statusMessage: 'Project list unavailable' })
  }
})
