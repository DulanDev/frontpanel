import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import FpButton from './FpButton.vue'
import FpPopover from './FpPopover.vue'

const mounted: VueWrapper[] = []
afterEach(() => {
  mounted.splice(0).forEach(wrapper => wrapper.unmount())
  document.body.innerHTML = ''
})

// A Tone button whose plate holds two buttons.
function tonePopover(options: { props?: Record<string, unknown>, attrs?: Record<string, unknown>, attachTo?: Element } = {}) {
  const wrapper = mount(FpPopover, {
    attachTo: options.attachTo ?? document.body,
    props: { label: 'Tone', ...options.props },
    attrs: options.attrs,
    slots: {
      trigger: () => h(FpButton, null, () => 'Tone'),
      default: () => [h(FpButton, null, () => 'Low'), h(FpButton, null, () => 'High')],
    },
  })
  mounted.push(wrapper)
  return wrapper
}

const plate = () => document.querySelector<HTMLElement>('.fp-popover')

async function open(wrapper: VueWrapper) {
  await wrapper.get('button').trigger('click')
  await flushPromises()
}

describe('fpPopover', () => {
  it('puts a dialog button on its trigger, closed', () => {
    const button = tonePopover().get('button')
    expect(button.attributes('aria-haspopup')).toBe('dialog')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(plate()).toBeNull()
  })

  it('drops a chrome plate of controls named by its label', async () => {
    const wrapper = tonePopover()
    await open(wrapper)
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    const box = plate()!
    expect(box.classList).toContain('fp-plate')
    expect(box.getAttribute('role')).toBe('dialog')
    expect(box.getAttribute('aria-label')).toBe('Tone')
    expect([...box.querySelectorAll('button')].map(button => button.textContent)).toEqual(['Low', 'High'])
  })

  it('is named by its label, not by its trigger', async () => {
    await open(tonePopover({ props: { label: 'Equaliser' } }))
    expect(plate()!.getAttribute('aria-label')).toBe('Equaliser')
    expect(plate()!.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('takes its trigger\'s name without a label', async () => {
    const wrapper = tonePopover({ props: { label: undefined } })
    await open(wrapper)
    expect(plate()!.hasAttribute('aria-label')).toBe(false)
    expect(plate()!.getAttribute('aria-labelledby')).toBe(wrapper.get('button').attributes('id'))
  })

  it('is held to the room on the screen', async () => {
    await open(tonePopover({ attrs: { style: 'gap: 4px' } }))
    expect(plate()!.style.maxHeight).toBe('var(--reka-popover-content-available-height)')
    expect(plate()!.style.maxWidth).toBe('var(--reka-popover-content-available-width)')
    expect(plate()!.style.gap).toBe('4px')
  })

  it('focuses its first control when it opens', async () => {
    await open(tonePopover())
    expect(document.activeElement?.textContent).toBe('Low')
  })

  it('closes on Escape and gives focus back to its trigger', async () => {
    const wrapper = tonePopover()
    await open(wrapper)
    plate()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(plate()).toBeNull()
    expect(document.activeElement).toBe(wrapper.get('button').element)
  })

  it('leaves the rest of the page alone unless modal', async () => {
    const wrapper = tonePopover()
    await open(wrapper)
    expect(document.querySelector('[aria-hidden="true"]')).toBeNull()
    wrapper.unmount()
    mounted.splice(0)
    document.body.innerHTML = ''

    await open(tonePopover({ props: { modal: true } }))
    expect(document.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('opens from v-model:open', async () => {
    tonePopover({ props: { open: true } })
    await flushPromises()
    expect(plate()).not.toBeNull()
  })

  it('puts class and other attributes on the plate', async () => {
    await open(tonePopover({ attrs: { 'class': 'wide', 'data-test': 'tone' } }))
    expect(plate()!.classList).toContain('wide')
    expect(plate()!.getAttribute('data-test')).toBe('tone')
  })

  it('carries the skin around its trigger to the plate', async () => {
    const host = document.createElement('div')
    host.dataset.fpSkin = 'gunmetal'
    document.body.append(host)
    await open(tonePopover({ attachTo: host }))
    expect(plate()!.closest('[data-fp-skin]')).not.toBe(host)
    expect(plate()!.dataset.fpSkin).toBe('gunmetal')
  })
})
