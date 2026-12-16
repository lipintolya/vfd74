import { onUnmounted, ref, type Ref } from 'vue'

/** Prepare the selected configuration without delaying the messenger link. */
export function useMessageCopy(message: Readonly<Ref<string>>) {
  const status = ref<'idle' | 'copied' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined

  async function copyMessage() {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(message.value)
      status.value = 'copied'
    } catch {
      status.value = 'failed'
    }
    timer = setTimeout(() => { status.value = 'idle' }, 4000)
  }

  onUnmounted(() => clearTimeout(timer))
  return { status, copyMessage }
}
