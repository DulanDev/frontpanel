import type { InjectionKey } from 'vue'

/** Set by an FpTooltipProvider, so the tooltips inside it share its timing instead of their own. */
export const tooltipProviderKey: InjectionKey<true> = Symbol('fp-tooltip-provider')

/** How long the pointer rests on a control before its tooltip opens, in milliseconds. */
export const tooltipDelay = 400
