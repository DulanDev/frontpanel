import type { AtRule } from 'postcss'
import { readFile } from 'node:fs/promises'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

const root = postcss.parse(await readFile(new URL('utilities.css', import.meta.url), 'utf8'))
const utilities = new Map<string, AtRule>()
root.walkAtRules('utility', rule => void utilities.set(rule.params, rule))

// An overlay mounts at the end of the page and carries its device's skin there, so it cannot take
// its text colour from the page: a Gunmetal dialog on a Silver page would be dark on dark.
describe('overlays', () => {
  it.each(['fp-dialog', 'fp-menu', 'fp-plate', 'fp-tooltip'])('%s sets its own ink', (name) => {
    expect(utilities.get(name)!.nodes!.some(node => node.type === 'decl' && node.prop === 'color')).toBe(true)
  })
})
