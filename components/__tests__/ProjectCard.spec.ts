import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

// Import the component
import ProjectCard from '../ProjectCard.vue'

describe('ProjectCard Component', () => {
  const defaultProps = {
    title: 'Test Project',
    slug: 'test-project',
    description: 'A test project description',
    image: '/images/test.jpg',
    category: 'Commercial',
    location: 'Tampa, FL',
    year: 2024,
    viewMode: 'grid' as const,
    priority: false,
  }

  it('renders with all props', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    expect(wrapper.html()).toContain('Test Project')
    expect(wrapper.html()).toContain('Commercial')
    expect(wrapper.html()).toContain('Tampa, FL')
    expect(wrapper.html()).toContain('2024')
  })

  it('offers WordPress card sizes as a srcset when they exist', () => {
    const srcset = 'https://cms.example/a-480x320.jpg 480w, https://cms.example/a-768x512.jpg 768w, https://cms.example/a-1024x683.jpg 1024w'
    const wrapper = mount(ProjectCard, {
      props: { ...defaultProps, image: 'https://cms.example/a-1024x683.jpg', imageSrcset: srcset },
    })

    const img = wrapper.find('img')
    expect(img.attributes('srcset')).toBe(srcset)
    // Defaults to the /projects grid's card width
    expect(img.attributes('sizes')).toBe('(min-width: 1280px) 768px, (min-width: 1024px) calc(66.6vw - 86px), (min-width: 640px) calc(100vw - 80px), calc(200vw - 64px)')
    expect(img.attributes('alt')).toBe('')
  })

  it('sizes a list-view srcset image for the crop of its third-width column', () => {
    const wrapper = mount(ProjectCard, {
      props: { ...defaultProps, viewMode: 'list' as const, imageSrcset: '/a-480.jpg 480w' },
    })

    expect(wrapper.find('img').attributes('sizes')).toBe('(min-width: 768px) 66vw, 200vw')
  })

  it('renders correct link path', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/projects/test-project')
  })

  it('names the link by its visible text so the label matches what is shown (WCAG 2.5.3)', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    const link = wrapper.find('a')
    expect(link.attributes('aria-label')).toBeUndefined()
    expect(link.text()).toContain('Test Project')
    expect(link.text()).toContain('Commercial')
    expect(link.text()).toContain('Tampa, FL')
  })

  it('has correct viewMode options', () => {
    const wrapper = mount(ProjectCard, {
      props: {
        ...defaultProps,
        viewMode: 'list',
      },
    })

    // List view mode should add flex class
    expect(wrapper.classes()).toContain('group')
  })

  it('marks the project image decorative so the link name is not read twice', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('alt')).toBe('')
  })

  it('shows category badge when category is provided', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    expect(wrapper.html()).toContain('Commercial')
  })

  it('does not show category badge when category is not provided', () => {
    const wrapper = mount(ProjectCard, {
      props: {
        title: 'Test Project',
        slug: 'test-project',
      },
    })

    // Should not have the category badge with bg-primary/10 styling
    expect(wrapper.html()).not.toContain('bg-primary/10')
  })

  it('shows location when provided', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    expect(wrapper.html()).toContain('Tampa, FL')
  })

  it('shows year when provided', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    expect(wrapper.html()).toContain('2024')
  })

  it('shows description when provided', () => {
    const wrapper = mount(ProjectCard, {
      props: defaultProps,
    })

    expect(wrapper.html()).toContain('A test project description')
  })

  it('shows fallback gradient when no image provided', () => {
    const wrapper = mount(ProjectCard, {
      props: {
        title: 'Test Project',
        slug: 'test-project',
        image: undefined,
      },
    })

    // Should show gradient placeholder
    expect(wrapper.html()).toContain('bg-gradient-to-br')
  })

  it('keeps the dark card title white on hover and shows hover on the border', () => {
    const wrapper = mount(ProjectCard, {
      props: { title: 'Test Project', slug: 'test', darkMode: true }
    })

    const title = wrapper.find('h3').classes()
    expect(title).toContain('text-white')
    expect(title.filter(c => c.includes('hover:text-'))).toEqual([])
    expect(wrapper.classes()).toContain('hover:border-neutral-400')
  })

  it('turns the light card title navy on hover', () => {
    const wrapper = mount(ProjectCard, {
      props: { title: 'Test Project', slug: 'test' }
    })

    expect(wrapper.find('h3').classes()).toContain('group-hover:text-primary')
  })

  it('crops a sheet preview to a readable part of it, and leaves other images whole', () => {
    const sheet = mount(ProjectCard, { props: { ...defaultProps, imageSrcset: '/a-480.jpg 480w' } })
    expect(sheet.find('img').classes()).toEqual(expect.arrayContaining(['scale-[2]', 'origin-[20%_30%]']))

    const photo = mount(ProjectCard, { props: defaultProps })
    expect(photo.find('img').classes()).not.toContain('scale-[2]')
  })

  it.each([['a sheet', '/a-480.jpg 480w'], ['another image', '']])('zooms %s on hover only when motion is allowed', (_, imageSrcset) => {
    const img = mount(ProjectCard, { props: { ...defaultProps, imageSrcset } }).find('img')
    const hover = img.classes().filter(c => c.includes('group-hover:scale'))
    expect(hover).toHaveLength(1)
    expect(hover[0].startsWith('motion-safe:')).toBe(true)
  })

  it('draws the placeholder only when there is no image', () => {
    expect(mount(ProjectCard, { props: defaultProps }).html()).not.toContain('bg-gradient-to-br')
    expect(mount(ProjectCard, { props: { ...defaultProps, image: '' } }).find('img').exists()).toBe(false)
  })

  it('has no badge for the Miscellaneous catch-all', () => {
    const wrapper = mount(ProjectCard, { props: { ...defaultProps, category: 'Miscellaneous' } })
    expect(wrapper.text()).not.toContain('Miscellaneous')
  })

  it.each([0, '0', ''])('never shows the year %j', (year) => {
    const wrapper = mount(ProjectCard, { props: { ...defaultProps, location: '', year } })
    expect(wrapper.text()).not.toMatch(/\b0\b/)
    expect(wrapper.find('.mt-auto').exists()).toBe(false)
  })

  it('uses the lighter grey for location and year on the dark card', () => {
    const wrapper = mount(ProjectCard, { props: { ...defaultProps, darkMode: true } })
    // neutral-500 is about 3:1 on the card's neutral-800; neutral-400 passes 4.5:1
    expect(wrapper.find('.mt-auto').classes()).toContain('text-neutral-400')
  })
})
