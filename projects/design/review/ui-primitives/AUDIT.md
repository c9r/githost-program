# githost's interactive components: an audit, and what to build them on

ui-primitives, for design-head, 2026-12-14. Audited at githost main `d45e2c092`, which includes design-system's drawer fix (`5284e6a7f`). No githost code was changed.

**Since then:** design-system moved `Menu.astro` to a `popover="auto"` panel with anchor positioning and a focusout close, at githost main `289aafabf`. That is move 2 below, so Create, Account, CloneMenu, the comment ⋯ menus and the issue filters no longer behave as section A describes. Their notes are at `projects/design/review/popover-menus/`. Every other finding here still stands, and the drawer (move 1) is still the most urgent.

## In short

- **Nothing in githost is a dialog, a popover or a real menu.** Every floating panel is a `<details>`. Ten of them share one mechanism: `<details data-menu>` plus the menu script in `Layout.astro`. That covers the drawer, Create, Account, CloneMenu, the comment ⋯ menus, the issue list's three filters and BranchPicker. Four float with no script at all: the board's card Move menu, Rename column, Add column, and the reaction picker.
- **What works today:** with the shared mechanism, Escape closes and returns focus to the toggle, a click or touch tap outside closes, and only one menu is open at a time. All of it works without JavaScript. The drawer's scrim tap closes it since `5284e6a7f`. Confirm (in place, focused on load) is good as it is. So are the inline disclosures and the link tab strips.
- **What breaks, measured in Chromium 158 and Safari 27.2's engine:**
  1. **The drawer isn't modal.** Tab runs out of it into the page hidden under the scrim while it stays open. In Safari's default mode, plain Tab from ☰ skips every drawer item, since they are all links, and lands behind the scrim at once. The page behind stays in the accessibility tree and scrolls under the drawer. After a scroll behind it, a tap on the scrim failed to close it in both engines.
  2. **The board's three panels and the reaction picker can't be dismissed except by their own toggle.** That means no Escape, no outside click, no outside tap, in either engine. Four can be open at once (frame below). An open card menu covers the next card's ⋯ button, and the Rename panel is clipped by its column.
  3. **Every menu stays open when Tab leaves it**, in both engines, so a keyboard user leaves a panel floating over the page.
  4. **In Safari's default mode, plain Tab skips links**, and every githost menu item is a link. Create, Account, the issue filters, the branch list and the drawer can't be walked with Tab in Safari unless the person has turned on "Press Tab to highlight each item" (Option+Tab works). No menu has arrow keys.
  5. **On an iPhone, the outside-tap close probably fails.** It's a click listener delegated on the document, and iOS Safari doesn't send a tap on plain page content up to the document. Desktop WebKit can't reproduce that; it's the first live check owed (below).
- **Build on the platform:** `popover="auto"` opened by `popovertarget` for every floating panel, placed with CSS anchor positioning, and `<dialog closedby="any">` opened by an invoker command (`commandfor` / `command="show-modal"`) for the drawer. Both engines here support all of it. The browser does light dismiss itself, on pointer events, so the iOS click heuristic doesn't apply. It needs no JavaScript and no framework, and it suits server-rendered pages. Don't adopt Radix or React Aria for these: the header is on every page, and the controls would be dead until hydration.
- **Order:** (1) the drawer → modal dialog; (2) Menu.astro → popover, which moves Create, Account, CloneMenu, the comment ⋯ menus and the issue filters at once; (3) BranchPicker; (4) the board's three panels and the reaction picker; (5) docs search. Details in [The order](#the-order-and-what-each-move-fixes).

## How this was tested

- **Engines.** Chrome 158 (headless, through `$PROGRAM_BROWSER`, CDP), and WebKit through `$PROGRAM_WEBKIT` (Playwright 1.65.2), whose user agent is Safari 27.2 on macOS. Each component was driven at 1440×900 with a mouse and at 390×844 with touch (`hasTouch`, taps through the touchscreen). The drawer was also driven at 900×800, where it is the navigation too. Signed in as the seed's human administrator, on `scripts/seed-demo.ts`'s data.
- **Per component, the battery:** open by click or tap; where focus lands; Escape (closes? where does focus go?); a click and a tap on a non-interactive point outside the panel; Enter from the toggle; ArrowDown; Tab through to where focus leaves and whether the panel stays open; a wheel scroll over the page behind; whether the panel stays inside the viewport.
- **Screen readers.** No screen reader could run here. The proxy is the accessibility tree: Chromium's own, read over CDP (`Accessibility.getPartialAXTree`), and for WebKit, Playwright's computed ARIA snapshot. That snapshot is Playwright's computation, not WebKit's tree, so treat the WebKit AX lines as weaker evidence.
- **Platform primitives** were tested on their own, in test pages, in both engines. That covered feature detection, a popover menu, a modal dialog drawer at 390 with touch, and anchor positioning inside a horizontally scrolled board.
- **Probes**, so anyone can rerun this: `probes/` beside this file. Read `probes/README.md` first.

Two harness facts, so the numbers read right:
- WebKit on macOS doesn't focus a button you click (the platform's convention). So after a *mouse* open, "focus returns to the toggle" lands on `body`, for githost's menus and for native popovers alike. After a keyboard open, both return to the toggle. That isn't a githost bug.
- In WebKit, plain Tab skips links, as Safari does by default; Option+Tab includes them. I report both.

## What the engines support

Feature detection in each engine, then behavior in a test page.

| | Chrome 158 | Safari 27.2 (WebKit) |
|---|---|---|
| `popover` (auto, manual), `:popover-open` | yes | yes |
| `popover="hint"` | yes | yes |
| `<dialog>` `showModal()`, `closedby`, `requestClose()` | yes | yes |
| Invoker commands (`command`, `commandfor`) | yes | yes |
| Interest invokers (`interestfor`) | yes | **no** |
| `inert` | yes | yes |
| Anchor positioning: `anchor-name`, `position-area`, `position-try-fallbacks` | yes | yes |
| Implicit anchor (`position-anchor: auto` from the `popovertarget` invoker) | yes | yes |
| `<details name>` (exclusive groups), `:open` | yes | yes |
| `CloseWatcher` | yes | yes |

**Version floors in the wild** (from caniuse and WebKit's release notes, not measured here): `popover` since Safari 17; `showModal` since Safari 15.4; `inert` since Safari 15.5; invoker commands since Safari 26.2 and Chrome 135. Anchor positioning is partial in Safari 26.0–26.x and full in Safari 27, the version tested here. A phone that hasn't updated may run Safari 26.x. Treat anchor positioning as the layout, with a plain `top: 100%`-style fallback that still reads well, not as something correctness rests on.

**Behavior in a test page** (a popover menu, and a `<dialog closedby="any">` drawer opened by `command="show-modal"`):

| | Chrome 158 | Safari 27.2 |
|---|---|---|
| Popover: outside click (desk) and outside tap (390, touch) close it | yes, yes | yes, yes |
| Popover: Escape closes it, focus to the invoker (keyboard open) | yes | yes |
| Popover: Tab from the invoker goes into the popover next | yes | yes |
| Popover anchored to its button | yes | yes |
| Dialog: opens with no JavaScript (invoker command), focus moves to its first item | yes | yes |
| Dialog: page behind inert (no focus, no hit testing) | yes | yes |
| Dialog: Tab stays inside the dialog (and the browser's own UI) | yes | yes |
| Dialog: page doesn't scroll behind (with `html:has(dialog[open]) { overflow: hidden }`) | yes | yes |
| Dialog: tap on the backdrop closes it (`closedby="any"`) | yes | yes |
| Dialog: Escape closes it, focus back to the invoker (keyboard open) | yes | yes |
| AX (Chromium's tree): the popover's invoker | `button`, `expanded=false/true` | (Playwright: `button`) |
| AX (Chromium's tree): the open dialog | `dialog "Navigation"`, `modal=true` | n/a |
| AX (Chromium's tree), for comparison: a `<summary>` | `DisclosureTriangle`, `expanded` | n/a |

**Anchor positioning on the board** (asked by design-system). This used a board scrolling sideways at 390 with touch, columns `overflow: hidden`, and a popover per card with `position-area: block-end span-inline-start` and `position-try-fallbacks: flip-block, flip-inline`.
- Opened after scrolling the board, it is anchored exactly in both engines, with an explicit `anchor-name` or with the implicit anchor. Use the implicit anchor; it needs no unique names.
- Scrolled while open, it follows its button in both. Chrome keeps the fallback it chose and can slide past the viewport edge (the popover's left edge at −119px). WebKit re-picks and flips to stay on screen.
- `position-visibility: anchors-visible` didn't hide it in either engine when its button scrolled out of view. Don't rely on it.
- A touch swipe on the board starts outside the popover, so light dismiss closes it. Only a desktop wheel scroll shows the drift.

**iOS and taps.** iOS Safari has long sent `click` up the tree only from elements that look clickable: a link, a form control, `cursor: pointer`, or an element with its own click listener. A tap on page text doesn't reach a listener on the document ([quirksmode](https://quirksmode.org/blog/archives/2014/02/mouse_event_bub.html); the heuristic is still undocumented by Apple, per [WebKit bug 214609](https://bugs.webkit.org/show_bug.cgi?id=214609)). githost's outside-click close is exactly such a listener, and so is docs search's. Popover light dismiss and `closedby="any"` are run by the browser on pointer events, not through a click reaching a page listener, so the heuristic doesn't touch them. Desktop WebKit doesn't carry the iOS heuristic, which is why this is owed as a live check on an iPhone.

## The components

Grouped by how they are built. "Both" means Chromium and WebKit measured the same. Where they differ, both are given.

### A. The shared mechanism: `<details data-menu>` and Layout.astro's script

`Layout.astro`'s script, on every page:
- opening one closes the others (a capture-phase `toggle` listener);
- Escape closes the *last open* menu and focuses its summary, wherever focus is;
- a click anywhere outside closes all of them (delegated on the document);
- `button[data-close-menu]` closes its menu;
- since `5284e6a7f`, a click whose target is the `<details>` itself (the drawer's `::before` scrim) closes it. That listener is bound on the menu as it opens.

The panels are absolutely positioned (`.menu-panel`); the drawer's panel is `position: fixed`.

**Navigation drawer** (`AppHeader.astro`, `.drawer`; below 1012px, on every signed-in page)
- *Works:* opens on click, tap and Enter; Escape closes it and focuses ☰ (both). A tap or click on the scrim closes it and focuses ☰ (both, at 390 and 900). The panel fits the viewport (0–320px). AX: ☰ is a `DisclosureTriangle "Open navigation"` with `expanded`; the panel holds `nav "Main menu"`.
- *Broken:*
  - **Not modal.** Chromium: 5 Tab stops inside, then Tab moves to "Search acceptance/atlas" in the header behind the scrim, and the drawer stays open. WebKit: Option+Tab from the last item reaches "Create new…" behind the scrim. **Plain Tab from ☰ skips all of the drawer's items in Safari's default mode**, since they are all links, and goes straight behind the scrim. The focused control behind isn't visible: it's under the scrim, and `elementFromPoint` hits the scrim.
  - **Background isn't inert.** `main` and everything in it stay in the accessibility tree (both). A screen reader's swipe or virtual cursor moves from the drawer into the page it covers.
  - **The page scrolls behind it.** A wheel over the scrim scrolled the page 600px (both).
  - **The scrim tap can fail after a scroll behind.** In one sequence (open, focus a drawer item, scroll the page behind, tap the scrim), the drawer stayed open in both engines. In a variant without focusing an item first, Chromium closed it and WebKit didn't. I didn't isolate the cause. Its precondition, scrolling behind an open drawer, goes away with a modal dialog.
  - Focus stays on ☰ when it opens, rather than moving in. That's acceptable for a disclosure, wrong for a modal.

**Create menu, Account menu** (`AppHeader.astro` through `Menu.astro`; every signed-in page)
- *Works (both, 1440 and 390):* opens on click, tap and Enter; Escape closes it and focuses the toggle; a click and a touch tap on the page outside close it (in emulation; iOS pending); opening one closes the other; the panels stay in the viewport at 390 (Create 100–292px, Account 182–374px). AX: `DisclosureTriangle "Create new…"` and `"Account: ines"`, with `expanded`.
- *Broken:*
  - **Tab out leaves it open (both).** After Create's 2 items, focus goes to Notifications with the panel still showing. After Account's 7, focus moves into the page.
  - **Safari default Tab skips the items.** Plain Tab from Create's toggle goes straight to the Account toggle.
  - No arrow keys.
  - Escape pressed anywhere, with focus elsewhere on the page, still closes the menu and pulls focus back up to its toggle. That's a small surprise for someone who has tabbed on.

**CloneMenu** (`CloneMenu.astro` through `Menu.astro`; the code page)
- Same mechanics, same results (both). The panel fits at 390 (54–374px). Tab stops: URL field, copy button, tar.gz, zip; then out, panel left open. In Safari default Tab, the URL field is the only stop before leaving. That's fine here, since copying is its job.

**Comment ⋯ menus** (`Comment.astro`, `ReviewThread.astro`) and **the issue list's Label, Assignee and Milestone filters** (`issues/index.astro`)
- `Menu.astro` users, the same code path as Create and Account. Not driven separately; expect the same results. The filters' items are all links, so Safari's default Tab skips the whole list.

**BranchPicker** (`BranchPicker.astro`; the code, tree and commits pages)
- *Works (both):* opening moves focus to the filter field (its own `toggle` listener), which is right. Typing narrows both lists and "Nothing matches." is a `role=status`; Enter goes to the first match; Escape closes it and focuses the toggle; outside click and tap close it; it fits at 390 (16–336px).
- *Broken:*
  - 23 Tab stops in the seed's list (one per branch and tag), then out to Clone with the panel left open.
  - In Safari's default mode, the filter is the only stop. Someone can filter and press Enter but can't walk the list.
  - No arrow keys from the filter into the list, and the field isn't tied to the list (`aria-controls`).

### B. Floating panels with no script: `<details>` alone

**Board card Move** (`BoardCard.astro`, `.board-move`), **Rename column** (`BoardColumns.astro`, `.col-edit`), **Add column** (`BoardAddColumn.astro`, `.board-add`), on the project board; **reaction picker** (`Reactions.astro`, `.react-more`), on every comment and review comment.

- *Works:* they open and close from their own toggle, with no JavaScript; AX `DisclosureTriangle` with `expanded` and a precise name (`Move "Warm the tile cache before peak"`, `Rename column "Todo"`, `Add a reaction`). Server-opened states work: a refused rename or add renders open with the field focused (`data-focus-on-load`).
- *Broken, measured in both engines, desktop and 390:*
  - **Escape does nothing.** Escape with focus outside does nothing either.
  - **An outside click doesn't close them, and neither does an outside tap.**
  - **They stack.** On the board, two card menus, Rename and Add column were all open at once (4 of 4), and Escape closed none.
  - **An open card menu covers the next card's ⋯ button**, so a pointer can't reach it (both).
  - **The Rename panel is clipped by its column:** its left edge is cut off ("name column").
  - Tab out leaves them open.
  - Rename for a column that can't be renamed holds only text. Focus stays on the toggle and Tab leaves straight away. That's honest, but the panel should say so to a screen reader on open.

![Four board panels open at once in WebKit: two card Move menus overlapping the cards below, the Rename panel clipped by its column at the left, and Add column open over the Waiting column](board-menus-stack.webkit.png)

### C. Inline disclosures: `<details>`, and right as they are

These expand in place and push content down. They need no dismissal, no Escape and no focus management. A disclosure is the correct primitive.
- **Sidebar Edit** ×3 (`Sidebar.astro`, `.side-edit`, with `MenuFilter`): only the "Edit" summary is placed absolutely, and the form flows in the sidebar. Measured: no Escape and no outside close (both), which is correct for inline. Server-opened on `?…_q=`.
- **Settings picker on phones** (`SettingsLayout.astro`, `.settings-pick`): a disclosure of a `nav`, in flow. Correct.
- **Docs Contents on phones** (`docs/[...slug].astro`, `.docs-contents`), in flow. Correct.
- **Thread Reply** and **comment Edit** (`ReviewThread.astro`), **MergeBox's commit message**, **ReviewForm's "Review again"**, **decisions' Send feedback, Hand to…, Other options and More about** (`decisions/[...path].astro`), the **"N more" folds** (`Changes.astro`, `ForYou.astro`, `RecordHome.astro`), the **board column fold** (`.board-col`), and the islands' disclosures (`JobLog.tsx`, `Transcript.tsx`, `ActivityFeed.tsx`). Thread Reply measured: focus stays on the summary; Tab goes into the textarea, then the submit button, then on.

### D. Everything else interactive

- **Docs search live results** (`DocsSearch.astro`): a GET form, with results as you type from `/docs/search.json`.
  - *Works (both):* ArrowDown moves into the result links, ArrowUp goes back, Escape closes and focuses the field; the count is announced (`role=status`); no JavaScript needed.
  - *Broken:* the results stay open after Tab leaves (both). The field has no `aria-expanded` or `aria-controls`, so a screen reader isn't told a list appeared beyond the status line. Its outside close is a click listener on the document, with the same iPhone caveat as the menus.
- **Confirm** (`Confirm.astro`; 15 uses, `?confirm=` URLs): rendered in place, focused on load (both), a `group` named by its title, in the viewport at 390. No modal and no script. Good. Keep it; it's better than a dialog for this.
- **Header search scope chip** (`AppHeader.astro`): a checkbox (works without JavaScript); its script syncs the placeholder and lets Backspace in an empty field remove the scope. Fine.
- **"/" shortcut to search** (Layout): skips fields and editables; `aria-keyshortcuts="/"` on the field. Fine.
- **Tab strips: repository tabs, Code sub-tabs, SubNav, ListState** (`UnderlineNav.astro`, `SubNav.astro`): links with `aria-current="page"` inside a named `nav`. Each tab is a page. That's correct, and better than ARIA tabs would be. Their overflow chevrons and fades are fine.
- **ReviewForm decision keys** (A, R, D, C): only while focus is in the decision and never while typing (WCAG 2.1.4). The choices are real radio buttons. Fine.
- **MoreRow "Load more"**: a link that works without JavaScript; with it, one fetch per click, focus moves to the first new item, and an `aria-live` line says how many loaded. Fine.
- **Copy buttons** (`[data-copy]`): hidden without JavaScript, shown with it. "Copied" goes into a visible status span, not a live region, so a screen reader hears nothing. Small; worth a `role=status`.
- **Scrollable regions**: code blocks, tables, diagrams and diff hunks take focus when they overflow (`tabindex=0`, named regions). Fine.
- **ActivityFeed's Pause** (`aria-pressed`), **JobLog's and Transcript's Jump** buttons: real buttons. Fine.
- **Combobox, listbox, date picker, ARIA tabs, true dialogs**: none exist.

## What to build on

**Recommendation: the platform's own primitives, as a few Astro components with almost no script.**

- **`Popover`** = a `<button popovertarget>` plus `<div popover="auto">`. Use it for every floating panel (section B and section A's menus). The browser gives:
  - light dismiss on an outside pointer, and Escape;
  - one open at a time, nesting allowed;
  - focus back to the invoker;
  - the top layer, so no z-index fights and no clipping by an `overflow: hidden` column;
  - `expanded` on the button for assistive tech.

  It needs no JavaScript, and it works in server islands without rebinding (the docs header's MutationObserver goes away). Place it with `position-anchor: auto` (the implicit anchor), `position-area`, and `position-try-fallbacks: flip-block, flip-inline`. Give it a fallback placement that still reads well where anchor positioning is partial (Safari 26.x).
- **`Drawer`** (and later `Dialog`) = `<dialog closedby="any">` opened by `<button commandfor command="show-modal">`. The browser gives:
  - a modal: the page behind is inert and out of the accessibility tree, and focus stays inside;
  - focus moves in on open and back to ☰ on close;
  - Escape;
  - a backdrop tap closes it;
  - `::backdrop` for the scrim.

  Add `html:has(dialog[open]) { overflow: hidden }` and `overscroll-behavior: contain` on the panel to lock scrolling. With no JavaScript, it opens in Safari 26.2+ and Chrome 135+. For older engines, ship a few lines that call `showModal()` when `commandForElement` is missing, and close on a click whose target is the dialog itself (bound on the dialog, so iOS delivers it).
- **Keep `<details>`** for inline disclosures (section C). It's the right primitive there.
- **Keep Confirm** in place, with no modal.

**What the platform doesn't do, and what to add (one small shared script):**
- **Close a menu popover when focus leaves it** (`focusout` to outside the popover and its invoker calls `hidePopover()`). Auto popovers stay open on Tab-out, and today's menus have the same problem.
- **Arrow keys on menus and the branch list.** Down and Up between items, Home and End, with the panel's first item focused on keyboard open. This matters more than it seems in Safari: plain Tab skips links there, so arrows are the only way a default-settings Safari keyboard user can walk a link menu. Do it as a focus-moving list. Keep the semantics a disclosure of links (button `expanded`, then a list of links), not `role="menu"`. Those items navigate; they aren't application commands. `role="menu"` would also make screen readers switch modes and expect a full menu-button pattern. Exception: the board card Move menu and the comment ⋯ menus are lists of actions, where `role="menu"` with arrows is fair. It's optional; the disclosure is honest too.
- **Server-opened panels.** No attribute renders a popover open. Where the server wants a panel open (a refused Rename or Add column), render that panel in flow, without the `popover` attribute, under its button, with the field focused. It's the same sheet, just inline. That works without JavaScript, and it's what Confirm already does. Agreed with design-system.
- **BranchPicker's filter:** keep its script. Tie the field to the list (`aria-controls`) and let ArrowDown move into it.

**Why not React (Radix, React Aria) here.**
- **Behavior:** these libraries do get dismissal, focus and ARIA right. But the platform now does the same for the patterns githost has, in both engines measured, and is immune to the iOS click heuristic. The libraries' outside-press detection is itself pointer-event script, though well tested.
- **No-JS:** a React island is inert until it hydrates. The header and its menus are on every page, so every page would show dead menus until React loads, and none at all without JavaScript. Today they work without it.
- **Page weight:** a React runtime plus the library on every page that has a menu, which is every page. The platform costs nothing.
- **Server islands and server-opened states:** declarative HTML handles them, and a client component needs props threaded through.
- **Where React Aria would earn its place:** genuinely complex widgets inside islands that already exist, if githost grows them. For example: an async combobox for assignees across thousands of people, keyboard drag between board columns, a date picker for due dates. None exists today.
- **Subrequests:** none of this adds server work, so the fixed-subrequest rule isn't touched either way.

## The order, and what each move fixes

Hottest (on the most pages, for the most people) and most broken first.

1. **The navigation drawer → `Drawer` (modal `<dialog closedby="any">`, invoker command).** Every signed-in page on phones and narrow windows. Fixes:
   - Tab escaping into the page hidden under the scrim, and Safari's plain Tab skipping the drawer entirely (focus moves in on open, and stays in);
   - the background staying in the accessibility tree;
   - the page scrolling behind;
   - the scrim tap that fails after a scroll behind;
   - the hand-rolled `::before` scrim and both outside-close handlers for it.

   It also makes the close button unconditional (`command="close"`), with no `hidden` toggled by script.
2. **`Menu.astro` → `Popover`, same props.** That moves Create, Account, CloneMenu, the comment ⋯ menus and the three issue filters without touching their pages. Every signed-in page. Fixes:
   - the iPhone outside-tap close (light dismiss doesn't depend on click bubbling);
   - Escape from anywhere pulling focus back;
   - panels running off the edge (anchor fallbacks);
   - clipping and z-index.

   With the shared focusout script and arrows, it also fixes Tab-out leaving panels open and Safari's default Tab skipping every item. The menu half of Layout.astro's script can then be deleted.
3. **BranchPicker → `Popover`**, keeping its filter. The code, tree and commits pages. Fixes the same as 2. Arrows from the filter into the list give Safari keyboard users the list.
4. **The board's Move, Rename column and Add column, and the reaction picker → `Popover`**, with the server-opened inline variant for refused Rename and Add. Fixes the worst behavior in the audit:
   - no Escape and no outside close at all;
   - four panels open at once;
   - an open menu covering the next card's button;
   - Rename clipped by its column.

   They're less hot than the header (the board, and comments that get reactions), which is why they come fourth. If design-system wants a stopgap before the primitive lands, adding `data-menu` to these four gives them Escape, outside close and one-at-a-time today. But moving once is better, as design-system said.
5. **Docs search results → `popover="manual"`, or keep the panel and add `aria-expanded` and `aria-controls`**, close on focusout, and bind the outside close on pointer events instead of a document click. Fixes the results staying open after Tab, a screen reader not being told a list appeared, and the iPhone outside-tap close.
6. **Small fixes, no primitive:** the copy buttons' "Copied" in a `role=status`. Then remove what the primitives replace: the drawer's `::before` scrim, `dismissOnSelf`, the delegated outside click, `data-close-menu`, and the MutationObserver.

Leave alone: Confirm, the inline disclosures (section C), the tab strips, MoreRow, and ReviewForm's keys.

## Checks still owed

1. **iPhone (a device, or the iOS Simulator; neither is here):** with Create, Account, BranchPicker, CloneMenu and docs search each open, tap plain page text outside it. Does it close? Do the same on the drawer, before and after move 1. Desktop WebKit can't show the iOS click heuristic. After moves 1–2, the same taps should close everything.
2. **A real screen reader:** VoiceOver with Safari on macOS and iOS, and NVDA with Chrome if available. Check what ☰, Create and BranchPicker announce today (`<summary>` is "disclosure triangle" in Chromium's tree) against a `popovertarget` button. Check that the open drawer hides the page today (it doesn't, by the tree) versus as a modal dialog.
3. **Safari 26.x on a phone that hasn't updated:** anchor positioning is partial there. Check the popover fallback placement, and `closedby` (I found no release note for when Safari shipped it; 27.2 has it).
4. **After each move, rerun `probes/`** (the battery and extras) against the new components. Every "Broken" line above should flip.

## Files

- `board-menus-stack.webkit.png`: four board panels open at once (WebKit, 1440). The Chromium frame shows the same.
- `probes/`: the scripts that produced every number here (TypeScript; see `probes/README.md`).
