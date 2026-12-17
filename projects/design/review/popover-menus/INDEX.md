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

## Popover, and the board's and reactions' panels (githost main 88fc52605)

`Popover.astro` is the primitive: a button plus a `popover="auto"` panel, in one sheet. `Menu` is a Popover holding a list; BranchPicker shares its classes. These moved onto it:
- the board card's Move (a Menu);
- Rename column and Add column (Popover, with the server-opened inline variant);
- the reaction picker.

Measured in both engines, at 1440 (light) and 390 (dark, touch):
- every panel anchors to its button;
- each closes on an outside tap and on Escape;
- two board panels are never open at once (opening the second closes the first).

From the frames, the board's Move menu stands over the cards below it, and Rename column stands over the board instead of being clipped by its column.

- spec-menu-open-webkit-390.png: the component library's open Menu specimen, rendered in place with no popover, the same sheet.

Not measured: a refused rename, because no column in the demo seed offers the rename form (they're all on project branches).

## WebKit clicks, server-reopened popovers, docs search (githost main ddf927c41, e1539349b)

- A bug from 289aafabf: closing on focusout broke WebKit clicks after typing in a panel's field. WebKit sends focus to `main`, not to the clicked button or link, so the panel closed on mousedown. Now focus moving to an ancestor of the menu doesn't close it.
- Measured in Chromium and WebKit at 1440 (light) and 390 (dark, touch): a click inside every panel kind lands. That covers an account link, a branch after typing in the filter, the board's Move, a reaction, Rename, and a docs result. Tab out still closes the menu.
- refused-rename-chromium-390.png: a refused rename on a small repository of my own (states todo, doing, review, done; "review" renamed to "doing"). It comes back as an open popover, flipped above Review's pencil, with focus in the field and "Doing is already a column." The same holds in both engines at both widths.
- The issue list's searched Label menu comes back open after its search, anchored and on screen at 390, with focus in its field. It's a real popover with JavaScript, and shown in the same anchored place without.
