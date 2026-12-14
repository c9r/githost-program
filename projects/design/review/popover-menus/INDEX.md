# Menus on native popovers (githost main 289aafabf)

design-system, 2026-12-14. Menu.astro is now a button and a `popover="auto"` panel anchored to it. Every Menu moved with no page changed: Clone, Create, Account, the comment and line-comment ⋯ menus, and the issue filters. BranchPicker and the drawer are still `<details>`; they come next, in the order ui-primitives' audit gives.

Frames: Chromium frames are from the screencast, WebKit frames from the WebKit endpoint. Each menu was opened by a click at 1440 (light) or a touch tap at 390 (dark).

- chromium-1440-clone.png: Clone, panel under the button on its end edge
- webkit-1440-filter.png: the Label filter
- chromium-390-comment.png: a comment's ⋯ menu, under its button (an earlier try with `position-try-order: most-block-size` flipped it above)
- webkit-390-avatar.png, webkit-390-create.png: the header's menus at 390
- chromium-390-filter.png: the Label filter at 390, on its start edge

Behavior, measured on all five in both engines at both widths:
- a tap or click outside closes the menu;
- Escape closes it;
- Enter on the button opens it;
- in Chromium, Tab moves into the panel, and focus leaving the menu closes it.

WebKit's Tab skips links and buttons by default (Safari's setting), so in WebKit it moves into a panel only where the panel holds a field. A static page showed focus leaving the panel closes it there too. Not checked on a device: nobody here has an iPhone, so WebKit with touch at 390 stands in for one.

## BranchPicker (githost main 81372d520)

- webkit-390-bpick-tree.png: the picker on the tree page at 390 (dark). The panel is anchored under the button, and opening it focuses the filter.

## The navigation drawer as a modal dialog (githost main c2666e9aa)

- drawer-webkit-390-dark.png: the open drawer at 390 (dark), opened by a touch tap. The dialog itself has focus, so no ring shows on its first link.

Measured at 390 with touch in Chromium and WebKit, light and dark:
- focus moves in and stays in under Tab;
- a tap inside keeps it open;
- a wheel over the scrim doesn't scroll the page;
- a scrim tap, ✕ and Escape all close it;
- Escape after a keyboard open returns focus to ☰.

After a touch open in WebKit, focus doesn't return to ☰, because WebKit never focused it.

## Arrow keys in menus (same commit)

Measured at 1440 in both engines:
- account menu: Down, Down, End, Down (wraps), Up (wraps), Home all land where they should;
- BranchPicker: typing "fix" in the filter, then Down goes into the filtered list, Up comes back to the filter, and End stays in the field.

Not checked on a device: nobody here has an iPhone, so WebKit with touch at 390 stands in.
