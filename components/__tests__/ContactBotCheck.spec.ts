import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ContactBotCheck from '../ContactBotCheck.vue'

type Options = Record<string, (value?: string) => void>
type Exposed = { getToken: () => Promise<string>, reset: () => void }

const script = () => document.head.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com"]')

describe('ContactBotCheck', () => {
  let options: Options
  const turnstile = {
    render: vi.fn((_el: HTMLElement, given: Options) => { options = given; return 'widget' }),
    reset: vi.fn(),
  }
  const inForm = () => {
    const wrapper = mount({
      components: { ContactBotCheck },
      template: '<form><input><ContactBotCheck ref="check" site-key="site" /></form>',
    }, { attachTo: document.body })
    return { wrapper, check: wrapper.vm.$refs.check as Exposed }
  }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })
  afterEach(() => {
    vi.useRealTimers()
    script()?.remove()
    delete (window as unknown as { turnstile?: unknown }).turnstile
  })

  const loadCloudflare = () => {
    Object.assign(window, { turnstile })
    script()!.onload!(new Event('load'))
  }

  it('loads nothing from Cloudflare until someone uses the form', async () => {
    const { wrapper } = inForm()
    expect(script()).toBeNull()

    await wrapper.get('input').trigger('focusin')
    expect(script()).not.toBeNull()
    wrapper.unmount()
  })

  it('gives the token, and asks for a new one after a message', async () => {
    const { wrapper, check } = inForm()
    const pending = check.getToken()
    loadCloudflare()
    options.callback!('token')
    await vi.advanceTimersByTimeAsync(200)
    expect(await pending).toBe('token')

    check.reset()
    expect(turnstile.reset).toHaveBeenCalledWith('widget')
    wrapper.unmount()
  })

  it('does not hold up the message when the script is blocked', async () => {
    const { wrapper, check } = inForm()
    const pending = check.getToken()
    script()!.onerror!(new Event('error'))
    await vi.advanceTimersByTimeAsync(200)
    expect(await pending).toBe('')

    // Nor the next one
    check.reset()
    expect(await check.getToken()).toBe('')
    wrapper.unmount()
  })

  it('gives up after a while, but waits for a person asked to tick the box', async () => {
    const { wrapper, check } = inForm()
    let settled = false
    const pending = check.getToken().then((value) => { settled = true; return value })
    loadCloudflare()
    options['before-interactive-callback']!()
    await vi.advanceTimersByTimeAsync(30000)
    expect(settled).toBe(false)
    options.callback!('ticked')
    await vi.advanceTimersByTimeAsync(200)
    expect(await pending).toBe('ticked')

    check.reset()
    const silent = check.getToken()
    await vi.advanceTimersByTimeAsync(8200)
    expect(await silent).toBe('')
    wrapper.unmount()
  })
})
