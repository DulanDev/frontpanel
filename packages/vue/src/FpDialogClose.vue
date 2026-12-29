<script setup lang="ts">
// Closes the FpDialog it sits in, such as a Cancel button in its footer.
import type { PrimitiveProps } from 'reka-ui'
import { DialogClose } from 'reka-ui'

export interface FpDialogCloseProps extends PrimitiveProps {}

const props = withDefaults(defineProps<FpDialogCloseProps>(), { as: 'button' })

defineSlots<{
  /** The button's content, or with `as-child` the button itself, such as an `FpButton`. */
  default?: () => unknown
}>()
</script>

<template>
  <DialogClose :as="props.as" :as-child="props.asChild">
    <slot />
  </DialogClose>
</template>
