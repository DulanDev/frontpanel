<script setup lang="ts">
// Shared timing for the tooltips inside it: once one is open, moving to the next opens it at once.
// Without one, each FpTooltip keeps its own timing and waits the delay again.
import { TooltipProvider } from 'reka-ui'
import { provide } from 'vue'
import { tooltipDelay, tooltipProviderKey } from './tooltip'

export interface FpTooltipProviderProps {
  /** How long the pointer rests on a control before its tooltip opens, in milliseconds. */
  delay?: number
}

const props = withDefaults(defineProps<FpTooltipProviderProps>(), { delay: tooltipDelay })

defineSlots<{
  /** The device, or the part of the page, whose tooltips share this timing. */
  default?: () => unknown
}>()

provide(tooltipProviderKey, true)
</script>

<template>
  <TooltipProvider :delay-duration="props.delay">
    <slot />
  </TooltipProvider>
</template>
