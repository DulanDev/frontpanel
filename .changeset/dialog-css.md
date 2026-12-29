---
'@frontpanel/css': minor
---

Dialog classes. `fp-dialog` lifts an `fp-module fp-window` into the middle of the screen, at most 28rem wide and 85% of the screen tall, with a deeper shadow; its `fp-window-body` scrolls while the title bar stays. With the page extra's `fp-sheet-panel` and a `data-fp-sheet` attribute it sits along the bottom edge instead. `fp-dialog-scrim` dims the page under it, in the new `--fp-color-scrim` token, and `fp-dialog-actions` is its row of buttons under a groove. `<Transition name="fp-dialog">` fades the dialog and scrim in and grows the dialog into place over 120 ms, instantly under reduced motion. In forced colours the scrim is clear and the dialog has a solid outline.
