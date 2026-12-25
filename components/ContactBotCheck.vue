<script setup lang="ts">
/**
 * Cloudflare Turnstile for the contact form. Invisible unless Cloudflare wants
 * the visitor to tick a box. Nothing is loaded from Cloudflare until someone
 * starts filling in the form.
 *
 * It never blocks sending: without a token the server holds the message as
 * possible spam, so a person whose browser blocks the script still gets through.
 */
interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (widgetId: string) => void
}

const props = defineProps<{ siteKey: string }>()

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const WAIT_MS = 8000
// Time to notice and tick the box, when Cloudflare shows one
const INTERACTIVE_WAIT_MS = 60000

const container = ref<HTMLElement | null>(null)
let token = ''
let failed = false
let interactive = false
let widgetId: string | null = null
let started = false
let form: HTMLFormElement | null = null

const api = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile

function render() {
  if (!container.value || widgetId) return
  widgetId = api()?.render(container.value, {
    sitekey: props.siteKey,
    appearance: 'interaction-only',
    'response-field': false,
    callback: (value: string) => {
      token = value
      interactive = false
    },
    'expired-callback': () => { token = '' },
    'error-callback': () => { failed = true },
    'before-interactive-callback': () => { interactive = true },
  }) ?? null
}

function start() {
  if (started) return
  started = true
  if (api()) return render()

  const script = document.createElement('script')
  script.src = SCRIPT_SRC
  script.async = true
  script.onload = render
  script.onerror = () => { failed = true }
  document.head.appendChild(script)
}

/** The token, or '' if the check fails or takes too long. */
async function getToken(): Promise<string> {
  start()
  const began = Date.now()
  while (!token && !failed && Date.now() - began < (interactive ? INTERACTIVE_WAIT_MS : WAIT_MS)) {
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  return token
}

/** A token works once, so each message needs a new one. */
function reset() {
  token = ''
  // Without a widget the script never loaded, so waiting again won't help
  if (!widgetId) return
  failed = false
  api()?.reset(widgetId)
}

defineExpose({ getToken, reset })

onMounted(() => {
  form = container.value?.closest('form') ?? null
  form?.addEventListener('focusin', start, { once: true })
})
onBeforeUnmount(() => form?.removeEventListener('focusin', start))
</script>

<template>
  <div ref="container" data-testid="bot-check" />
</template>
