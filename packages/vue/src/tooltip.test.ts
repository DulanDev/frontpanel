import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import FpButton from './FpButton.vue'
import FpTooltip from './FpTooltip.vue'
import FpTooltipProvider from './FpTooltipProvider.vue'

const mounted: VueWrapper[] = []
afterEach(() => {
  mounted.splice(0).forEach(wrapper => wrapper.unmount())
  document.body.innerHTML = ''
  vi.useRealTimers()
})

// A Rec button with a tooltip.
function recTip(props: Record<string, unknown> = {}) {
  return h(FpTooltip, { text: 'Record from the tuner', ...props }, {
    trigger: () => h(FpButton, null, () => 'Rec'),
  })
}

function mountTip(render: () => ReturnType<typeof h>, options: { attachTo?: Element } = {}) {
  const wrapper = mount({ render }, { attachTo: options.attachTo ?? document.body })
  mounted.push(wrapper)
  return wrapper
}

const tag = () => document.querySelector<HTMLElement>('.fp-tooltip')

async function hover(wrapper: VueWrapper) {
  await wrapper.get('button').trigger('pointermove', { pointerType: 'mouse' })
}

describe('fpTooltip', () => {
  it('shows nothing until asked', () => {
    mountTip(() => recTip())
    expect(tag()).toBeNull()
  })

  it('lights an LCD tag that describes its trigger when the trigger takes focus', async () => {
    const wrapper = mountTip(() => recTip())
    await wrapper.get('button').trigger('focus')
    await flushPromises()
    expect(tag()!.textContent).toContain('Record from the tuner')

    const describedBy = wrapper.get('button').attributes('aria-describedby')!
    const description = document.getElementById(describedBy)!
    expect(description.getAttribute('role')).toBe('tooltip')
    expect(description.textContent).toBe('Record from the tuner')
  })

  it('leaves the trigger its own name', async () => {
    const wrapper = mountTip(() => recTip())
    await wrapper.get('button').trigger('focus')
    await flushPromises()
    expect(wrapper.get('button').attributes('aria-label')).toBeUndefined()
    expect(wrapper.get('button').text()).toBe('Rec')
  })

  it('opens on hover after 400 ms', async () => {
    vi.useFakeTimers()
    const wrapper = mountTip(() => recTip())
    await hover(wrapper)
    vi.advanceTimersByTime(390)
    await flushPromises()
    expect(tag()).toBeNull()
    vi.advanceTimersByTime(20)
    await flushPromises()
    expect(tag()).not.toBeNull()
  })

  it('does not open on touch', async () => {
    vi.useFakeTimers()
    const wrapper = mountTip(() => recTip())
    await wrapper.get('button').trigger('pointermove', { pointerType: 'touch' })
    vi.advanceTimersByTime(1000)
    await flushPromises()
    expect(tag()).toBeNull()
  })

  it('closes on Escape', async () => {
    const wrapper = mountTip(() => recTip())
    await wrapper.get('button').trigger('focus')
    await flushPromises()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(tag()).toBeNull()
  })

  it('opens from v-model:open', async () => {
    mountTip(() => recTip({ open: true }))
    await flushPromises()
    expect(tag()).not.toBeNull()
  })

  it('puts class and other attributes on the tag', async () => {
    mountTip(() => recTip({ 'open': true, 'class': 'wide', 'data-test': 'rec' }))
    await flushPromises()
    expect(tag()!.classList).toContain('wide')
    expect(tag()!.getAttribute('data-test')).toBe('rec')
  })

  it('carries the skin around its trigger to the tag', async () => {
    const host = document.createElement('div')
    host.dataset.fpSkin = 'gunmetal'
    document.body.append(host)
    const wrapper = mountTip(() => recTip(), { attachTo: host })
    await wrapper.get('button').trigger('focus')
    await flushPromises()
    expect(tag()!.closest('[data-fp-skin]')).not.toBe(host)
    expect(tag()!.dataset.fpSkin).toBe('gunmetal')
  })
})

describe('fpTooltipProvider', () => {
  it('sets the delay for the tooltips inside it', async () => {
    vi.useFakeTimers()
    const wrapper = mountTip(() => h(FpTooltipProvider, { delay: 1000 }, () => recTip()))
    await hover(wrapper)
    vi.advanceTimersByTime(500)
    await flushPromises()
    expect(tag()).toBeNull()
    vi.advanceTimersByTime(510)
    await flushPromises()
    expect(tag()).not.toBeNull()
  })
})
