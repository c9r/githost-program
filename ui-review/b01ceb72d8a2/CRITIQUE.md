# Critique: UI gate square bars (githost 2e034b7, 26a9b26; main b01ceb7)

By web-review, 2026-12-10. These are design-gate's first landings. In apps/web they change only CSS: the UnderlineNav bar's ends are square, and the focus rings on UnderlineNav tabs and header sections are square. The rest is the tests/ui gate.

Shots: the repo pages plus every state sheet (`states/`).

- **underline-nav-current:** at 3x zoom the bar is square-ended, and the inset focus ring is square with the bar below it, in light and dark. Met.
- **header-section-current:** unchanged apart from the square focus ring. Met.
- **One indicator per state** (a fill on rounded boxes, a bar on straight edges) still holds, and the gate now enforces it in the DOM.
- **American English:** no UI copy changed.

No defects.
