import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import FpButton from './FpButton.vue'
import FpDialog from './FpDialog.vue'
import FpDialogClose from './FpDialogClose.vue'
import FpGelButton from './FpGelButton.vue'

const mounted: VueWrapper[] = []
afterEach(() => {
  mounted.splice(0).forEach(wrapper => wrapper.unmount())
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

// An Eject dialog on a chrome button, with Cancel and Eject under it unless `footer` is false.
function ejectDialog(options: { props?: Record<string, unknown>, attrs?: Record<string, unknown>, body?: () => unknown, footer?: boolean, attachTo?: Element } = {}) {
  const wrapper = mount(FpDialog, {
    attachTo: options.attachTo ?? document.body,
    props: { title: 'Eject disc', ...options.props },
    attrs: options.attrs,
    slots: {
      trigger: () => h(FpButton, null, () => 'Eject'),
      default: options.body ?? (() => h('p', null, 'The tray opens and playback stops.')),
      ...(options.footer === false
        ? {}
        : {
            footer: () => [
              h(FpDialogClose, { asChild: true }, () => h(FpButton, null, () => 'Cancel')),
              h(FpGelButton, null, () => 'Eject'),
            ],
          }),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')

async function open(wrapper: VueWrapper) {
  await wrapper.get('button').trigger('click')
  await flushPromises()
}

describe('fpDialog', () => {
  it('puts a dialog button on its trigger, closed', () => {
    const button = ejectDialog().get('button')
    expect(button.attributes('aria-haspopup')).toBe('dialog')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(dialog()).toBeNull()
  })

  it('opens a window named by its title over a scrim', async () => {
    const wrapper = ejectDialog()
    await open(wrapper)
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')

    const box = dialog()!
    expect([...box.classList]).toEqual(expect.arrayContaining(['fp-module', 'fp-window', 'fp-dialog']))
    const title = document.getElementById(box.getAttribute('aria-labelledby')!)!
    expect(title.tagName).toBe('H2')
    expect(title.textContent?.trim()).toBe('Eject disc')
    expect(box.querySelector('.fp-window-body')!.textContent).toBe('The tray opens and playback stops.')
    expect(document.querySelector('.fp-dialog-scrim')).not.toBeNull()
  })

  it('sets the title at the heading level given', async () => {
    await open(ejectDialog({ props: { level: 3 } }))
    expect(document.getElementById(dialog()!.getAttribute('aria-labelledby')!)!.tagName).toBe('H3')
  })

  it('closes from its title-bar close button', async () => {
    const wrapper = ejectDialog()
    await open(wrapper)
    const close = dialog()!.querySelector<HTMLButtonElement>('.fp-module-title button')!
    expect(close.getAttribute('aria-label')).toBe('Close Eject disc')
    close.click()
    await flushPromises()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(dialog()).toBeNull()
  })

  it('names the close button with closeLabel', async () => {
    await open(ejectDialog({ props: { closeLabel: 'Keep the disc' } }))
    expect(dialog()!.querySelector('.fp-module-title button')!.getAttribute('aria-label')).toBe('Keep the disc')
  })

  it('closes on Escape', async () => {
    const wrapper = ejectDialog()
    await open(wrapper)
    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('sets its footer in an action row, where FpDialogClose closes it', async () => {
    const wrapper = ejectDialog()
    await open(wrapper)
    const actions = dialog()!.querySelector('.fp-dialog-actions')!
    expect([...actions.querySelectorAll('button')].map(button => button.textContent?.trim())).toEqual(['Cancel', 'Eject'])
    actions.querySelector('button')!.click()
    await flushPromises()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('leaves out the action row without a footer', async () => {
    await open(ejectDialog({ footer: false }))
    expect(dialog()!.querySelector('.fp-dialog-actions')).toBeNull()
  })

  it('opens from v-model:open', async () => {
    ejectDialog({ props: { open: true } })
    await flushPromises()
    expect(dialog()).not.toBeNull()
  })

  it('wears the bottom sheet with sheet', async () => {
    await open(ejectDialog({ props: { sheet: true } }))
    const box = dialog()!
    expect(box.classList).toContain('fp-sheet-panel')
    expect(box.classList).not.toContain('fp-module')
    expect(box.hasAttribute('data-fp-sheet')).toBe(true)
  })

  it('puts class and other attributes on the dialog', async () => {
    await open(ejectDialog({ attrs: { 'class': 'wide', 'data-test': 'eject' } }))
    expect(dialog()!.classList).toContain('wide')
    expect(dialog()!.getAttribute('data-test')).toBe('eject')
  })

  it('carries the skin around its trigger to the dialog and scrim', async () => {
    const host = document.createElement('div')
    host.dataset.fpSkin = 'gunmetal'
    document.body.append(host)
    await open(ejectDialog({ attachTo: host }))
    expect(dialog()!.closest('[data-fp-skin]')).not.toBe(host)
    expect(dialog()!.dataset.fpSkin).toBe('gunmetal')
    expect(document.querySelector<HTMLElement>('.fp-dialog-scrim')!.dataset.fpSkin).toBe('gunmetal')
  })

  it('focuses the first control in its content or footer when it opens', async () => {
    await open(ejectDialog())
    expect(document.activeElement?.textContent?.trim()).toBe('Cancel')
  })

  it('skips a control that cannot take focus', async () => {
    await open(ejectDialog({ body: () => [h('input', { type: 'hidden', name: 'token' }), h('button', { tabindex: -1 }, 'Skip'), h('input', { id: 'name' })] }))
    expect(document.activeElement?.id).toBe('name')
  })

  it('moves on when a control refuses focus, such as one that is not shown', async () => {
    await open(ejectDialog({ body: () => h('input', { id: 'folded', onVnodeMounted: ({ el }) => {
      el!.focus = () => {}
    } }) }))
    expect(document.activeElement?.textContent?.trim()).toBe('Cancel')
  })

  it('scrolls its body with the thin scrollbar', async () => {
    await open(ejectDialog())
    expect(dialog()!.querySelector('.fp-window-body')!.classList).toContain('fp-scroll-thin')
  })

  it('focuses its close button when its content and footer have no control', async () => {
    await open(ejectDialog({ footer: false }))
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close Eject disc')
  })

  it('leaves the first focus to an @open-auto-focus handler', async () => {
    const wrapper = ejectDialog({
      attrs: {
        onOpenAutoFocus: (event: Event) => {
          event.preventDefault()
          ;[...document.querySelectorAll<HTMLElement>('.fp-dialog-actions button')].at(-1)!.focus()
        },
      },
    })
    await open(wrapper)
    expect(document.activeElement?.textContent?.trim()).toBe('Eject')
  })

  it('opens without warnings', async () => {
    const warn = vi.spyOn(console, 'warn')
    await open(ejectDialog())
    expect(warn).not.toHaveBeenCalled()
  })
})
