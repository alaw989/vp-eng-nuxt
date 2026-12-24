/**
 * API Proxy for Single Project by Slug
 * GET /api/projects/[slug]
 * Fetches a single project from WordPress REST API
 * Fails with 502 when WordPress cannot be read
 */
const config = useRuntimeConfig()
const WP_API_URL = config.wpApiUrl

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    setResponseStatus(event, 400)
    return {
      success: false,
      error: 'Slug parameter is required',
    }
  }

  try {
    const response = await $fetch(`${WP_API_URL}/projects?slug=${slug}&_embed=true`, {
      timeout: 10000,
    })

    // WordPress returns an array, extract first item
    const data = Array.isArray(response) ? response[0] : response

    if (!data) {
      setResponseStatus(event, 404)
      return {
        success: false,
        error: 'Project not found',
      }
    }

    return {
      success: true,
      data,
    }
  } catch (error: any) {
    console.warn(`Reading project "${slug}" from WordPress failed:`, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Project unavailable' })
  }
})
