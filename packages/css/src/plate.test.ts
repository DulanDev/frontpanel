import type { AtRule } from 'postcss'
import { readFile } from 'node:fs/promises'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

const root = postcss.parse(await readFile(new URL('utilities.css', import.meta.url), 'utf8'))
const utilities = new Map<string, AtRule>()
root.walkAtRules('utility', rule => void utilities.set(rule.params, rule))

// Each rule of a utility as text, so two utilities can be compared rule by rule.
const rules = (name: string) => utilities.get(name)!.nodes!.filter(node => node.type !== 'comment').map(node => node.toString())

// The generator has no way to build one class on another, so fp-menu carries fp-plate's rules
// itself. A change to the plate must reach the menu, or the two floating panels drift apart.
describe('fp-plate', () => {
  it('has all its rules in fp-menu too', () => {
    const menu = rules('fp-menu')
    expect(rules('fp-plate').filter(rule => !menu.includes(rule))).toEqual([])
  })
})

// The top of the plate's chrome is too light for Gunmetal's ink. On a plate of controls that
// highlight ends inside the padding, however tall the plate, so text sits only between chrome-100
// and chrome-300: pairs contrast-pairs.ts holds to WCAG AA for `ink`, not for `ink-soft`.
describe('fp-popover', () => {
  const popover = utilities.get('fp-popover')!.toString()

  it('ends its highlight inside its padding', () => {
    const padding = /padding: ([\d.]+)rem;/.exec(popover)?.[1]
    const highlight = /var\(--fp-color-chrome-100\) ([\d.]+)rem,/.exec(popover)?.[1]
    expect(Number(highlight)).toBeGreaterThan(0)
    expect(Number(highlight)).toBeLessThanOrEqual(Number(padding))
  })

  it('prints its silkscreen labels in full ink', () => {
    expect(popover).toMatch(/\.fp-silk \{\s*color: var\(--fp-color-ink\);/)
  })
})
