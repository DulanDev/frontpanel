<script setup lang="ts">
// A plate of controls, such as a knob or a row of keys, that drops from the button in its trigger
// slot. Reka's Popover supplies the behaviour and ARIA (focus moves in and back, Escape and a click
// outside close it).
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, ref, useAttrs } from 'vue'
import { useCarriedSkin } from './skin'

export interface FpPopoverProps {
  /** The plate's accessible name. Without one it takes the trigger's. */
  label?: string
  /** The side of the trigger the plate drops on. It flips to the other side when there is no room. */
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** How the plate lines up with the trigger along that side. */
  align?: 'start' | 'center' | 'end'
  /**
   * Shuts out the rest of the page while the plate is open: focus stays inside it, and pointer
   * events and scrolling outside it are blocked. Off by default, so the device stays in use while
   * a control on the plate is set.
   */
  modal?: boolean
  /**
   * Where the plate is mounted, a selector or an element. It takes the skin of the nearest
   * `data-fp-skin` around the trigger with it; a custom skin set on another selector needs `to`
   * inside that element.
   */
  to?: string | HTMLElement
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FpPopoverProps>(), { side: 'bottom', align: 'start', to: 'body' })

defineSlots<{
  /**
   * The button that opens the plate, such as an `FpButton`. It gets `aria-haspopup` and
   * `aria-expanded`, which hold a chrome button down while the plate is open.
   */
  trigger?: (props: { open: boolean }) => unknown
  /** The plate's controls. The first takes focus when it opens. */
  default?: () => unknown
}>()

const open = defineModel<boolean>('open', { default: false })

// Class, style and any other attribute go on the plate.
const attrs = useAttrs()

const trigger = ref<{ $el: Node }>()
const skin = useCarriedSkin(trigger, open)

// Reka names the plate after its trigger with aria-labelledby, which beats an aria-label. With
// as-child the plate's own element decides, so a label there takes the trigger's name off.
const name = computed(() => props.label ? { 'aria-label': props.label, 'aria-labelledby': undefined } : {})
</script>

<template>
  <PopoverRoot v-model:open="open" :modal="props.modal">
    <PopoverTrigger ref="trigger" as-child>
      <slot name="trigger" :open="open" />
    </PopoverTrigger>
    <PopoverPortal :to="props.to">
      <PopoverContent
        as-child
        v-bind="attrs"
        class="fp-plate fp-popover"
        :data-fp-skin="skin"
        :side="props.side"
        :align="props.align"
        :side-offset="4"
        :collision-padding="8"
        :style="{
          maxHeight: 'var(--reka-popover-content-available-height)',
          maxWidth: 'var(--reka-popover-content-available-width)',
        }"
      >
        <div v-bind="name">
          <slot />
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
