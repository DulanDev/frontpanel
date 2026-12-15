import type { Ref } from 'vue'
import { onMounted, ref, watch } from 'vue'

/**
 * An overlay is mounted at the end of the page, outside any skin set around the device, so it
 * carries the skin of the element that opened it. Returns that skin, read each time the overlay
 * opens, for the overlay's `data-fp-skin`.
 */
export function useCarriedSkin(trigger: Ref<{ $el: Node } | undefined>, open: Ref<boolean>): Ref<string | undefined> {
  const skin = ref<string>()
  function read() {
    const el = trigger.value?.$el
    skin.value = el instanceof Element ? el.closest('[data-fp-skin]')?.getAttribute('data-fp-skin') ?? undefined : undefined
  }
  watch(open, (isOpen) => {
    if (isOpen)
      read()
  })
  onMounted(() => {
    if (open.value)
      read()
  })
  return skin
}
