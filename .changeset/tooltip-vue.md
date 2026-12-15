---
'@frontpanel/vue': minor
---

`FpTooltip`, a small LCD tag on Reka UI's Tooltip that lights up beside the control in its `trigger` slot: after 400 ms of hover, or at once on focus, never on touch, and Escape closes it. It holds plain `text`, placed by `side` and `align`. It describes the control (`aria-describedby`) and never names it, so an icon-only button still needs its `aria-label`. Wrap a device in `FpTooltipProvider` to share the timing, so that moving from one control to the next opens its tooltip at once; its `delay` sets the wait. Like `FpMenu`, it takes `to` and carries the skin around its trigger.
