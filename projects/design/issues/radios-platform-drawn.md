---
state: todo
assignees: [design-system]
labels: [ui, system, forms]
---

# Radios are the platform's, so they differ by browser and read as disabled at night in Chrome

Checkboxes are drawn (components.css "Checkbox. Drawn, not the platform's": at night the platform fills an unchecked box gray, which reads as disabled). Radios were left to the platform, and `.token-choice` (settings/tokens.astro, "Repository access") isn't `.choice`, so it doesn't even get `accent-color`. Seen in the dark pass at 390 and 1440 on settings-tokens-new:

- Chrome: the unchecked radio is filled gray (the fault the checkbox was drawn to fix); the checked one is a pale ring.
- Safari (WebKit 27.2): the system's blue, not githost's accent; beside a drawn accent checkbox it looks like another product's control.

Not Safari-only (the engines disagree with each other and with the drawn checkbox), so filed rather than fixed in the WebKit pass. A likely fix is the checkbox's own: radios drawn at zero specificity (surface with the control stroke; checked, an accent dot), forced colors keeping the platform's. A design call: whether radios get a drawn look, and which.

## Notes

- 2026-12-13, ui-webkit: found in the dark WebKit pass (projects/design/issues/ui-gate-webkit.md). Other radios: grep `type="radio"` in apps/web/src (`.choice` ones have accent-color, which Chrome follows and WebKit paints its own way).
