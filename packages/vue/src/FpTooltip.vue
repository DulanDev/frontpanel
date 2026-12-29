<script setup lang="ts">
// A tooltip: a small LCD tag that lights up beside a control on hover or focus. Reka's Tooltip
// supplies the behaviour and ARIA (it describes its trigger; Escape closes it; touch never opens it).
import type { FunctionalComponent, VNode } from 'vue'
import { Slot, TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui'
import { cloneVNode, Comment, Fragment, h, inject, ref, useAttrs } from 'vue'
import { useCarriedSkin } from './skin'
import { tooltipDelay, tooltipProviderKey } from './tooltip'

export interface FpTooltipProps {
  /**
   * The tag's text. It describes the control, read after the control's own name; it never names
   * it, so an icon-only button still needs an `aria-label`.
   */
  text: string
  /** The side of the trigger the tag lights on. It flips to the other side when there is no room. */
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** How the tag lines up with the trigger along that side. */
  align?: 'start' | 'center' | 'end'
  /**
   * Where the tag is mounted, a selector or an element. It takes the skin of the nearest
   * `data-fp-skin` around the trigger with it; a custom skin set on another selector needs `to`
   * inside that element.
   */
  to?: string | HTMLElement
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FpTooltipProps>(), { side: 'top', align: 'center', to: 'body' })

defineSlots<{
  /**
   * The control the tag describes, such as an `FpButton`. It must take focus. A description it
   * already has (`aria-describedby`) is read before the tag's.
   */
  trigger?: (props: { open: boolean }) => unknown
}>()

const open = defineModel<boolean>('open', { default: false })

// Class, style and any other attribute go on the tag. Reka reads the description off the tag only
// once, so the template also gives it `text` as the aria-label, which it follows.
const attrs = useAttrs()

const trigger = ref<{ $el: Node }>()
const skin = useCarriedSkin(trigger, open)

// Inside an FpTooltipProvider the tooltip shares its timing; on its own it brings its own.
const shared = inject(tooltipProviderKey, false)
const Passthrough: FunctionalComponent = (_, { slots }) => slots.default?.()

// Reka hands the control its attributes, but the control's own win, so one that already has an
// aria-describedby would lose the tag's. This sits between the two and gives it both.
const Described: FunctionalComponent = (_, { attrs, slots }) => {
  const control = firstControl(slots.default?.() ?? [])
  if (!control)
    return null
  const ids = [control.props?.['aria-describedby'], attrs['aria-describedby']].filter(Boolean).join(' ')
  return h(Slot, attrs, () => ids ? cloneVNode(control, { 'aria-describedby': ids }) : control)
}
Described.inheritAttrs = false

function firstControl(nodes: VNode[]): VNode | undefined {
  for (const node of nodes) {
    const control = node.type === Fragment && Array.isArray(node.children) ? firstControl(node.children as VNode[]) : node
    if (control && control.type !== Comment)
      return control
  }
}
</script>

<template>
  <component :is="shared ? Passthrough : TooltipProvider" v-bind="shared ? {} : { delayDuration: tooltipDelay }">
    <TooltipRoot v-model:open="open">
      <TooltipTrigger ref="trigger" as-child>
        <Described>
          <slot name="trigger" :open="open" />
        </Described>
      </TooltipTrigger>
      <TooltipPortal :to="props.to">
        <Transition name="fp-tooltip">
          <TooltipContent
            v-bind="attrs"
            :aria-label="props.text"
            class="fp-tooltip"
            :data-fp-skin="skin"
            :side="props.side"
            :align="props.align"
            :side-offset="6"
            :collision-padding="8"
          >
            {{ props.text }}
          </TooltipContent>
        </Transition>
      </TooltipPortal>
    </TooltipRoot>
  </component>
</template>
