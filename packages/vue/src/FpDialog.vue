<script setup lang="ts">
// A dialog: a window lifted over the page, over a dimmed scrim. Reka's Dialog supplies the
// behaviour and ARIA (focus held inside, Escape and a click outside close it, focus goes back to
// the trigger).
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import { ref, useAttrs } from 'vue'
import FpButton from './FpButton.vue'
import FpIcon from './FpIcon.vue'
import { useCarriedSkin } from './skin'

export interface FpDialogProps {
  /** The dialog's name, shown in its title bar; it also names the dialog for assistive tech. */
  title: string
  /** The title's heading level. */
  level?: 2 | 3 | 4 | 5 | 6
  /** The close button's accessible name. Defaults to "Close" and the title. */
  closeLabel?: string
  /**
   * Wears the phone bottom sheet (`fp-sheet-panel`, in the opt-in page extra) along the bottom
   * edge, sliding up with `fp-sheet`, instead of the window in the middle of the screen. Choose when
   * to use it yourself, for example from a media query.
   */
  sheet?: boolean
  /**
   * Where the dialog is mounted, a selector or an element. It takes the skin of the nearest
   * `data-fp-skin` around the trigger with it; a custom skin set on another selector needs `to`
   * inside that element.
   */
  to?: string | HTMLElement
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FpDialogProps>(), { level: 2, to: 'body' })

defineSlots<{
  /**
   * The button that opens the dialog, such as an `FpButton`. Leave it out to open the dialog only
   * from `v-model:open`; focus then goes back wherever it was.
   */
  trigger?: (props: { open: boolean }) => unknown
  /** The dialog's content. It scrolls when it is taller than the screen allows. */
  default?: () => unknown
  /** A row of buttons under the content. An `FpDialogClose` among them closes the dialog. */
  footer?: () => unknown
}>()

const open = defineModel<boolean>('open', { default: false })

// Class, style and any other attribute go on the dialog. Reka points aria-describedby at a
// description part this dialog does not have, so it is left off unless the caller sets one.
const attrs = useAttrs()

const trigger = ref<{ $el: Node }>()
const skin = useCarriedSkin(trigger, open)

// Reka focuses the first control in the dialog, which is the close button in the title bar. Focus
// goes to the first control in the content or footer instead, and to the close button only when
// they have none. A control can refuse focus (one that is not shown, or in a disabled fieldset), so
// each is tried until focus lands in the dialog. A caller's own @open-auto-focus decides for itself.
const focusable = ['a[href]', 'button', 'input:not([type="hidden"])', 'select', 'textarea', '[tabindex]']
  .map(control => `${control}:not([disabled], [tabindex="-1"])`)
  .join(', ')
function focusFirst(event: Event) {
  if (attrs.onOpenAutoFocus)
    return
  const box = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
  for (const control of box?.querySelectorAll<HTMLElement>(`:is(.fp-window-body, .fp-dialog-actions) :is(${focusable})`) ?? []) {
    control.focus()
    // Not `=== control`: a group of keys hands focus on to its latched key.
    if (box?.contains(document.activeElement)) {
      event.preventDefault()
      return
    }
  }
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" ref="trigger" as-child>
      <slot name="trigger" :open="open" />
    </DialogTrigger>
    <DialogPortal :to="props.to">
      <Transition name="fp-dialog">
        <DialogOverlay class="fp-dialog-scrim" :data-fp-skin="skin" />
      </Transition>
      <Transition :name="props.sheet ? 'fp-sheet' : 'fp-dialog'">
        <DialogContent
          v-bind="{ 'aria-describedby': undefined, ...attrs }"
          class="fp-window fp-dialog"
          :class="[props.sheet ? 'fp-sheet-panel' : 'fp-module']"
          :data-fp-sheet="props.sheet ? '' : undefined"
          :data-fp-skin="skin"
          @open-auto-focus="focusFirst"
        >
          <div class="fp-module-title">
            <DialogTitle :as="`h${props.level}`" class="fp-silk fp-window-title">
              {{ props.title }}
            </DialogTitle>
            <DialogClose as-child>
              <FpButton :aria-label="props.closeLabel ?? `Close ${props.title}`">
                <FpIcon name="close" />
              </FpButton>
            </DialogClose>
          </div>
          <div class="fp-window-body fp-scroll-thin">
            <slot />
          </div>
          <div v-if="$slots.footer" class="fp-dialog-actions">
            <slot name="footer" />
          </div>
        </DialogContent>
      </Transition>
    </DialogPortal>
  </DialogRoot>
</template>
