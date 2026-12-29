---
'@frontpanel/vue': minor
---

`FpDialog`, a window lifted over the page on Reka UI's Dialog: a chrome title bar named by `title` (at heading `level`), a close button always in it (`closeLabel`), a body that scrolls, and an optional `footer` slot for a row of buttons, where an `FpDialogClose` closes it. Open it from the `trigger` slot or `v-model:open`. Focus stays inside while it is open and goes back to the trigger after; Escape or a click on the dimmed page closes it. `sheet` sets it along the bottom edge as the page extra's bottom sheet, for phones. Like `FpMenu`, it takes `to` and carries the skin around its trigger.
